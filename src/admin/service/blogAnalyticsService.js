const blogs = require("../../models/blogModel");
const blogReads = require("../../models/blogReadModel");

const ENGAGED_SECONDS = 30;   // a view counts as a "real read" after 30s of active reading
const FINISHED_SCROLL = 90;   // reader reached 90% of the article

function rangeMatch(days, slug) {
    const match = {};
    if (days > 0) match.createdAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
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
    const allowed = [1, 7, 30, 90, 365, 0];
    let days = Number(req.query.days);
    if (!allowed.includes(days)) days = 30;
    const slug = req.query.slug ? String(req.query.slug).toLowerCase() : "";
    const match = rangeMatch(days, slug);

    const [totalRows, perBlogRows, daily, countries, devices, referrers, blogRows, first] = await Promise.all([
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
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } },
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
        blogs.find({}, { pageTitle: 1, title: 1, status: 1, date: 1 }).lean(),
        blogReads.findOne({}, { createdAt: 1 }).sort({ createdAt: 1 }).lean(),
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
            .filter((b) => b.status === "checked" && !seen.has(String(b.pageTitle || "").toLowerCase()))
            .forEach((b) => perBlog.push({ slug: String(b.pageTitle).toLowerCase(), title: b.title, date: b.date || "", ...shape({}) }));
    }

    return {
        days,
        slug,
        blogTitle: slug ? (titles[slug] && titles[slug].title) || slug : "",
        totals: shape(totalRows[0] || {}),
        perBlog,
        daily: daily.map((d) => ({
            day: d._id,
            views: d.views,
            readers: d.visitors.length,
            avgSeconds: d.views ? Math.round(d.totalSeconds / d.views) : 0,
        })),
        countries,
        devices,
        referrers,
        trackingSince: first ? first.createdAt : null,
    };
};
