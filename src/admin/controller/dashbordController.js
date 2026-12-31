const formModel = require("../../models/formModel");
const blogModel = require("../../models/blogModel");
const blogReads = require("../../models/blogReadModel");
const BlogTime = require("../../utils/blogTime");

const DAY = 24 * 60 * 60 * 1000;

exports.showdashboard = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        const now = Date.now();
        const today = BlogTime.istParts().date;
        const todayStart = BlogTime.fromIst(today);
        const weekStart = new Date(todayStart.getTime() - 6 * DAY);
        const chartStart = new Date(todayStart.getTime() - 13 * DAY);

        const [blogs, leadsTotal, leadsToday, leadsWeek, leadsOpen, latestLeads, readsToday, readsWeek, perDay, topBlogs] = await Promise.all([
            blogModel.find({}, { title: 1, pageTitle: 1, status: 1, date: 1, schedule: 1, author: 1, image: 1, createdAt: 1 }).lean(),
            formModel.countDocuments({}),
            formModel.countDocuments({ createdAt: { $gte: todayStart } }),
            formModel.countDocuments({ createdAt: { $gte: weekStart } }),
            formModel.countDocuments({ assignedTo: "" }),
            formModel.find({}, { name: 1, email: 1, country: 1, subject: 1, pagefrom: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(6).lean(),
            blogReads.aggregate([{ $match: { createdAt: { $gte: todayStart } } }, { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: "$visitor" } } }]),
            blogReads.aggregate([{ $match: { createdAt: { $gte: weekStart } } }, { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: "$visitor" }, seconds: { $sum: "$seconds" } } }]),
            blogReads.aggregate([
                { $match: { createdAt: { $gte: chartStart } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } }, views: { $sum: 1 } } },
            ]),
            blogReads.aggregate([
                { $match: { createdAt: { $gte: new Date(now - 30 * DAY) } } },
                { $group: { _id: "$slug", views: { $sum: 1 }, seconds: { $sum: "$seconds" } } },
                { $sort: { views: -1 } },
                { $limit: 5 },
            ]),
        ]);

        const counts = { total: blogs.length, live: 0, scheduled: 0, draft: 0, thisMonth: 0 };
        const bySlug = {};
        blogs.forEach((b) => {
            counts[BlogTime.blogState(b, now)]++;
            if (String(b.date || "").startsWith(today.slice(0, 7))) counts.thisMonth++;
            bySlug[String(b.pageTitle || "").trim().toLowerCase()] = b;
        });

        const latestBlogs = blogs
            .map((b) => ({ ...b, at: BlogTime.publishAt(b), state: BlogTime.blogState(b, now) }))
            .sort((a, b) => (b.at ? b.at.getTime() : 0) - (a.at ? a.at.getTime() : 0) || new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 6)
            .map((b) => ({ ...b, when: b.at ? BlogTime.formatIst(b.at, !!(b.schedule && b.schedule.slice(0, 10) === b.date)) : b.date }));

        const dayViews = {};
        perDay.forEach((d) => { dayViews[d._id] = d.views; });
        const chart = [];
        for (let i = 13; i >= 0; i--) {
            const ymd = BlogTime.istParts(new Date(todayStart.getTime() - i * DAY + 6 * 60 * 60 * 1000)).date;
            chart.push({ day: ymd, views: dayViews[ymd] || 0 });
        }

        const wk = readsWeek[0] || {};
        res.render("dashboard", {
            sessiondata: req.session.data,
            userdata: req.session.data.permissions,
            formData: leadsOpen,
            stats: {
                blogs: counts,
                leads: { total: leadsTotal, today: leadsToday, week: leadsWeek, open: leadsOpen },
                reads: {
                    today: readsToday[0] ? readsToday[0].views : 0,
                    todayReaders: readsToday[0] ? readsToday[0].visitors.length : 0,
                    week: wk.views || 0,
                    weekReaders: wk.visitors ? wk.visitors.length : 0,
                    weekAvg: wk.views ? Math.round(wk.seconds / wk.views) : 0,
                },
            },
            chart,
            latestLeads: latestLeads.map((l) => ({ ...l, when: BlogTime.formatIst(l.createdAt) })),
            latestBlogs,
            topBlogs: topBlogs.map((t) => ({
                slug: t._id,
                title: (bySlug[t._id] && bySlug[t._id].title) || t._id,
                views: t.views,
                avgSeconds: t.views ? Math.round(t.seconds / t.views) : 0,
            })),
            todayText: BlogTime.formatIst(new Date(), false),
        });
    } catch (error) {
        next(error);
    }
};

// Small numbers shown as badges in the side menu.
exports.navCounts = async (req, res) => {
    try {
        const now = Date.now();
        const [leadsOpen, blogs] = await Promise.all([
            formModel.countDocuments({ assignedTo: "" }),
            blogModel.find({}, { status: 1, date: 1, schedule: 1 }).lean(),
        ]);
        const c = { live: 0, scheduled: 0, draft: 0 };
        blogs.forEach((b) => { c[BlogTime.blogState(b, now)]++; });
        res.json({ status: true, leadsOpen, blogs: blogs.length, ...c });
    } catch (e) {
        res.json({ status: false });
    }
};
