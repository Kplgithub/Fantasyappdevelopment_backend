const blogs = require("../../models/blogModel");
const blogReads = require("../../models/blogReadModel");
const BlogTime = require("../../utils/blogTime");

const ENGAGED_SECONDS = 30;   // a view counts as a "real read" after 30s of active reading
const FINISHED_SCROLL = 90;   // reader reached 90% of the article

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

// Start of an IST calendar day, as a Date. `ymd` is "YYYY-MM-DD".
function istDayStart(ymd) { return BlogTime.fromIst(ymd); }
function addDaysYmd(ymd, n) { return BlogTime.istParts(new Date(istDayStart(ymd).getTime() + n * DAY + 6 * HOUR)).date; }

const PRESETS = {
    today: "Today",
    yesterday: "Yesterday",
    "24h": "Last 24 hours",
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    this_month: "This month",
    last_month: "Last month",
    "90d": "Last 90 days",
    "12m": "Last 12 months",
    all: "All time",
    custom: "Custom range",
};

// Works out the [start, end) window, in IST, from the query string.
// range = one of PRESETS; custom uses from/to ("YYYY-MM-DD" or "YYYY-MM-DDTHH:mm", IST).
// The old ?days=N links still work.
function resolveRange(query) {
    const now = new Date();
    const today = BlogTime.istParts(now).date;
    let range = String(query.range || "");
    if (!PRESETS[range]) {
        const legacy = { 1: "24h", 7: "7d", 30: "30d", 90: "90d", 365: "12m", 0: "all" };
        range = query.days !== undefined && legacy[Number(query.days)] ? legacy[Number(query.days)] : "30d";
    }
    let start = null, end = now;
    switch (range) {
        case "today": start = istDayStart(today); break;
        case "yesterday": start = istDayStart(addDaysYmd(today, -1)); end = istDayStart(today); break;
        case "24h": start = new Date(now.getTime() - DAY); break;
        case "7d": start = istDayStart(addDaysYmd(today, -6)); break;
        case "30d": start = istDayStart(addDaysYmd(today, -29)); break;
        case "90d": start = istDayStart(addDaysYmd(today, -89)); break;
        case "12m": start = istDayStart(addDaysYmd(today, -364)); break;
        case "this_month": start = istDayStart(today.slice(0, 8) + "01"); break;
        case "last_month": {
            const first = today.slice(0, 8) + "01";
            const prev = addDaysYmd(first, -1);
            start = istDayStart(prev.slice(0, 8) + "01");
            end = istDayStart(first);
            break;
        }
        case "custom": {
            const from = String(query.from || ""), to = String(query.to || "");
            start = BlogTime.fromIst(from) || istDayStart(addDaysYmd(today, -6));
            // A date-only "to" includes that whole day.
            const toDate = BlogTime.fromIst(to);
            end = toDate ? (/T/.test(to) ? new Date(toDate.getTime() + 60 * 1000) : new Date(toDate.getTime() + DAY)) : now;
            if (end < start) { const t = start; start = end; end = t; }
            break;
        }
        default: start = null; // all
    }
    return { range, label: PRESETS[range], start, end };
}

function rangeMatch(r, slug) {
    const match = {};
    if (r.start || r.end) {
        match.createdAt = {};
        if (r.start) match.createdAt.$gte = r.start;
        if (r.end) match.createdAt.$lt = r.end;
    }
    if (slug) match.slug = slug;
    return match;
}

const summaryGroup = {
    views: { $sum: 1 },
    visitors: { $addToSet: "$visitor" },
    totalSeconds: { $sum: "$seconds" },
    avgScroll: { $avg: "$scroll" },
    engaged: { $sum: { $cond: [{ $gte: ["$seconds", ENGAGED_SECONDS] }, 1, 0] } },
    engagedSeconds: { $sum: { $cond: [{ $gte: ["$seconds", ENGAGED_SECONDS] }, "$seconds", 0] } },
    finished: { $sum: { $cond: [{ $gte: ["$scroll", FINISHED_SCROLL] }, 1, 0] } },
    lastView: { $max: "$createdAt" },
};

function shape(row) {
    const views = row.views || 0;
    return {
        views,
        readers: row.visitors ? row.visitors.length : 0,
        avgSeconds: views ? Math.round(row.totalSeconds / views) : 0,
        avgEngagedSeconds: row.engaged ? Math.round(row.engagedSeconds / row.engaged) : 0,
        totalMinutes: Math.round((row.totalSeconds || 0) / 60),
        avgScroll: Math.round(row.avgScroll || 0),
        engaged: row.engaged || 0,
        engagedRate: views ? Math.round((row.engaged / views) * 100) : 0,
        finished: row.finished || 0,
        finishedRate: views ? Math.round((row.finished / views) * 100) : 0,
        lastView: row.lastView || null,
    };
}

async function breakdown(match, field, limit) {
    const rows = await blogReads.aggregate([
        { $match: match },
        { $group: { _id: "$" + field, views: { $sum: 1 }, visitors: { $addToSet: "$visitor" }, totalSeconds: { $sum: "$seconds" } } },
        { $sort: { views: -1 } },
        { $limit: limit },
    ]);
    return rows.map((r) => ({
        name: r._id || "Unknown",
        views: r.views,
        readers: r.visitors.length,
        avgSeconds: r.views ? Math.round(r.totalSeconds / r.views) : 0,
    }));
}

exports.analytics = async (req) => {
    const r = resolveRange(req.query);
    const slug = req.query.slug ? String(req.query.slug).toLowerCase() : "";
    const match = rangeMatch(r, slug);
    const first = await blogReads.findOne(slug ? { slug } : {}, { createdAt: 1 }).sort({ createdAt: 1 }).lean();
    // "All time" starts at the first tracked view.
    const chartStart = r.start || (first ? first.createdAt : new Date());
    const spanMs = r.end - chartStart;
    const hourly = spanMs <= 2 * DAY + HOUR;
    const bucketFormat = hourly ? "%Y-%m-%dT%H" : "%Y-%m-%d";
    // Same-length window just before this one, for the "vs previous" change.
    const prevMatch = r.start ? rangeMatch({ start: new Date(r.start.getTime() - spanMs), end: r.start }, slug) : null;

    const [totalRows, perBlogRows, daily, countries, devices, referrers, blogRows, prevRows] = await Promise.all([
        blogReads.aggregate([{ $match: match }, { $group: { _id: null, ...summaryGroup } }]),
        slug ? [] : blogReads.aggregate([
            { $match: match },
            { $group: { _id: "$slug", ...summaryGroup } },
            { $sort: { views: -1 } },
        ]),
        blogReads.aggregate([
            { $match: match },
            {
                $group: {
                    _id: { $dateToString: { format: bucketFormat, date: "$createdAt", timezone: "Asia/Kolkata" } },
                    views: { $sum: 1 },
                    visitors: { $addToSet: "$visitor" },
                    totalSeconds: { $sum: "$seconds" },
                },
            },
            { $sort: { _id: 1 } },
        ]),
        breakdown(match, "country", 15),
        breakdown(match, "device", 5),
        breakdown(match, "referrer", 15),
        // Titles for every blog, including ones nobody has read yet.
        blogs.find({}, { pageTitle: 1, title: 1, status: 1, date: 1, schedule: 1 }).lean(),
        prevMatch ? blogReads.aggregate([{ $match: prevMatch }, { $group: { _id: null, ...summaryGroup } }]) : [],
    ]);

    const titles = {};
    blogRows.forEach((b) => { titles[String(b.pageTitle || "").toLowerCase()] = b; });

    let perBlog = [];
    if (!slug) {
        const seen = new Set();
        perBlog = perBlogRows.map((r) => {
            seen.add(r._id);
            const b = titles[r._id] || {};
            return { slug: r._id, title: b.title || r._id, date: b.date || "", ...shape(r) };
        });
        blogRows
            .filter((b) => BlogTime.isLive(b) && !seen.has(String(b.pageTitle || "").toLowerCase()))
            .forEach((b) => perBlog.push({ slug: String(b.pageTitle).toLowerCase(), title: b.title, date: b.date || "", ...shape({}) }));
    }

    // One bar per IST day (or hour for short ranges), including days with no views.
    const byKey = {};
    daily.forEach((d) => { byKey[d._id] = d; });
    const series = [];
    if (hourly) {
        // Step on IST hour boundaries (IST is UTC+5:30, so not on UTC hours).
        const off = BlogTime.IST_OFFSET_MS;
        const firstHour = Math.floor((chartStart.getTime() + off) / HOUR) * HOUR - off;
        for (let t = firstHour; t < r.end.getTime(); t += HOUR) {
            const p = BlogTime.istParts(new Date(t));
            const key = p.date + "T" + p.time.slice(0, 2);
            if (series.length && series[series.length - 1].key === key) continue;
            series.push({ key, label: p.time.slice(0, 2) + ":00", day: p.date });
        }
    } else {
        let ymd = BlogTime.istParts(chartStart).date;
        const last = BlogTime.istParts(new Date(r.end.getTime() - 1)).date;
        for (let i = 0; ymd <= last && i < 800; i++) { series.push({ key: ymd, label: ymd, day: ymd }); ymd = addDaysYmd(ymd, 1); }
    }
    const chart = series.map((s) => {
        const d = byKey[s.key];
        return {
            key: s.key, label: s.label, day: s.day,
            views: d ? d.views : 0,
            readers: d ? d.visitors.length : 0,
            avgSeconds: d && d.views ? Math.round(d.totalSeconds / d.views) : 0,
        };
    });

    const totals = shape(totalRows[0] || {});
    const prev = prevMatch ? shape(prevRows[0] || {}) : null;

    return {
        range: r.range,
        rangeLabel: r.label,
        start: r.start,
        end: r.end,
        startText: BlogTime.formatIst(chartStart),
        endText: BlogTime.formatIst(r.end),
        bucket: hourly ? "hour" : "day",
        presets: PRESETS,
        slug,
        blogTitle: slug ? (titles[slug] && titles[slug].title) || slug : "",
        totals,
        previous: prev,
        perBlog,
        daily: chart,
        countries,
        devices,
        referrers,
        trackingSince: first ? first.createdAt : null,
    };
};

exports.resolveRange = resolveRange;
