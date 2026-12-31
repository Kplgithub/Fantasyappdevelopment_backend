

const adminModel = require("../../models/adminModel");
const blogModel = require("../../models/blogModel");
const CategoryModel = require('../../models/categorymodel')
const Redis = require('../../utils/redis')
const IndexNow = require('../../utils/indexnow')
const blogReads = require('../../models/blogReadModel')
const BlogTime = require('../../utils/blogTime')

exports.blogs_page = async (req) => {
    try {
        const data = await CategoryModel.find();
        if (data) {
            return data
        }

    } catch (error) {
        throw error;
    }
}

exports.add_blog_data = async (req) => {
    try {
        console.log(req.body,"jjjjjjjjjjjjjjjjjjjjjj")
        if (req.fileValidationError) {
            return {
                status: false,
                message: req.fileValidationError
            }

        } else {
            let dataObj = req.body;
            if (dataObj) {
                if (req.file) {
                    // if (data[0].image) {
                    //     let filePath = `public/${data[0].image}`;
                    //     if (fs.existsSync(filePath) == true) {
                    //         fs.unlinkSync(filePath);
                    //     };
                    // };
                    dataObj.image = `${req.body?.typename}/${req.file?.filename}`;
                }
                let status = dataObj.status ? "checked" : "unchecked";
                let blog = await blogModel.create({
                    title: dataObj.title,
                    status: status,
                    description: dataObj.description,
                    image: dataObj.image,
                    author: dataObj.author,
                    category: dataObj.category,
                    date: dataObj.date,
                    schedule: BlogTime.scheduleFrom(dataObj.date, dataObj.time),
                    additionalData: dataObj.additionalData,
                    pageTitle: dataObj?.pageTitle?.trim(),
                    meta: dataObj.meta,
                    titleTag: dataObj.titleTag,
                    faqs: dataObj.faqs
                })
               
             await Redis.deletedata('blogs')
                if (BlogTime.isLive(blog)) IndexNow.pingBlogs([blog.pageTitle])
                return {
                    status: true,
                    message: "Blog created successfully"
                }
            };
        }
    } catch (error) {
        console.log(error)
        throw error;
    }
};

exports.edit_blog = async (req) => {
    try {
        let id = req.query.Id;
        let data = await blogModel.findById(id)
        let category = await CategoryModel.find()
        if (data) {
            return {
                data: data,
                category: category
            };
        }
        if (!data) {
            return false
        }
    } catch (error) {
        throw error;
    }
};

exports.edit_blog_data = async (req) => {
    try {
        let id = req.query.Id;
        if (req.file) {
            req.body.image = `${req.body?.typename}/${req.file?.filename}`;
        }
       const isChecked = req.body.status === 'true';
const status = isChecked ? 'checked' : 'unchecked';
        const before = await blogModel.findById(id, { pageTitle: 1, status: 1 })
        let data = await blogModel.updateOne({ _id: id }, {
            $set: {
                title: req.body.title,
                status: status,
                description: req.body.description,
                image: req.body.image,
                author: req.body.author,
                category: req.body.category,
                date: req.body.date,
                schedule: BlogTime.scheduleFrom(req.body.date, req.body.time),
                additionalData: req.body.additionalData,
                pageTitle: req?.body.pageTitle.trim(),
                meta: req.body.meta,
                titleTag: req.body.titleTag,
                faqs: req.body.faqs || []
            },
            new: true
        })
        if (data.modifiedCount == 1) {
            let keyname = `blogs`
            await Redis.deletedata(keyname)
            
            // Clear the specific blog's Redis cache key so changes show immediately
            if (req.body.pageTitle) {
                let individualKey = `blogs-${req.body.pageTitle.trim()}`;
                await Redis.deletedata(individualKey);
            }
            if (before?.pageTitle) await Redis.deletedata(`blogs-${before.pageTitle.trim()}`);

            // Ping the live URL, plus the old one if the slug changed or the
            // post was unpublished, so crawlers see the redirect or 404.
            const wasLive = before?.status === "checked"
            const nowLive = BlogTime.isLive({ status, date: req.body.date, schedule: BlogTime.scheduleFrom(req.body.date, req.body.time) })
            if (nowLive || wasLive) {
                IndexNow.pingBlogs([
                    nowLive && req.body.pageTitle,
                    wasLive && before.pageTitle,
                ])
            }
            
            return {
                status: true,
            };
        }
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        }
    } catch (error) {
        throw error;
    }
};

exports.delete_blog_data = async (req) => {
    try {
        let id = req.query.Id;
        const before = await blogModel.findById(id, { pageTitle: 1, status: 1 })
        let data = await blogModel.deleteOne({ _id: id })
        if (data.deletedCount == 1) {
            let keyname = `blogs`
            await Redis.deletedata(keyname)
            if (before?.pageTitle) await Redis.deletedata(`blogs-${before.pageTitle.trim()}`)
            if (before?.status === "checked") IndexNow.pingBlogs([before.pageTitle])
            return {
                status: true,
            };
        }
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        }
    } catch (error) {
        throw error;
    }
};
exports.blog_Status_Change = async (req) => {
    try {
        let keyname = `blogs`
        let title = req.body.title;
        const isChecked =
    req.body.status === true ||
    req.body.status === "true" ||
    req.body.status === "on" ||
    req.body.status === "1";


        let status = isChecked ? 'checked' : 'unchecked';
        if (req.file) {
            req.body.image = `${req.body?.typename}/${req.file?.filename}`;
        }
        // Ensure 'status' field exists for old data
        let data = await blogModel.findOne({ title: title });
        if (data && typeof data.status === 'undefined') {
            data.status = status;
            await data.save();
        } else {
            data = await blogModel.findOneAndUpdate(
                { title: title },
                { $set: { status: status } },
                { new: true }
            );
            
        }
        
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        } else {
            await Redis.deletedata(keyname)
            if (data.pageTitle) await Redis.deletedata(`blogs-${data.pageTitle.trim()}`)
            IndexNow.pingBlogs([data.pageTitle])
            return {
                status: true,
                message: "Blog status updated successfully",
            };
        }
    } catch (error) {
        console.log("sdfgwergergwergwe", error)
        throw error;
    }
};

exports.viewBlog_page_data = async (req) => {
    try {
        const q = Object.assign({}, req.query, req.body);
        const limit = Number(q.length) === -1 ? 100000 : (Number(q.length) || 25);
        const start = Number(q.start) || 0;
        const searchValue = String((q.search && q.search.value) || q.q || '').trim().toLowerCase();
        const dateFrom = /^\d{4}-\d{2}-\d{2}$/.test(q.dateFrom || '') ? q.dateFrom : '';
        const dateTo = /^\d{4}-\d{2}-\d{2}$/.test(q.dateTo || '') ? q.dateTo : '';
        const state = ['live', 'scheduled', 'draft'].includes(q.state) ? q.state : '';
        const author = String(q.author || '').trim();
        const sort = String(q.sort || 'newest');
        const now = Date.now();

        const all = await blogModel.find({}, { additionalData: 0, faqs: 0 }).lean();

        // All-time and last-30-day views per blog slug.
        const since30 = new Date(now - 30 * 24 * 60 * 60 * 1000);
        const viewRows = await blogReads.aggregate([
            { $group: { _id: "$slug", views: { $sum: 1 }, recent: { $sum: { $cond: [{ $gte: ["$createdAt", since30] }, 1, 0] } } } }
        ]);
        const views = {};
        viewRows.forEach((r) => { views[r._id] = r; });

        const today = BlogTime.istParts().date;
        const monthPrefix = today.slice(0, 7);
        const summary = { total: all.length, live: 0, scheduled: 0, draft: 0, thisMonth: 0 };
        const authors = new Set();

        let rows = all.map((b) => {
            const st = BlogTime.blogState(b, now);
            summary[st]++;
            if (String(b.date || '').startsWith(monthPrefix)) summary.thisMonth++;
            if (b.author) authors.add(b.author);
            const slug = String(b.pageTitle || '').trim().toLowerCase();
            const v = views[slug] || {};
            return { b, st, slug, at: BlogTime.publishAt(b), views: v.views || 0, recent: v.recent || 0 };
        });

        const totalRecords = rows.length;
        rows = rows.filter((r) => {
            const d = String(r.b.date || '');
            if (dateFrom && d < dateFrom) return false;
            if (dateTo && d > dateTo) return false;
            if (state && r.st !== state) return false;
            if (author && r.b.author !== author) return false;
            if (searchValue) {
                const hay = [r.b.title, r.b.author, r.b.category, r.b.description, r.b.pageTitle].join(' ').toLowerCase();
                if (!hay.includes(searchValue)) return false;
            }
            return true;
        });

        const t = (r) => (r.at ? r.at.getTime() : 0);
        const sorters = {
            newest: (x, y) => t(y) - t(x) || new Date(y.b.createdAt) - new Date(x.b.createdAt),
            oldest: (x, y) => t(x) - t(y) || new Date(x.b.createdAt) - new Date(y.b.createdAt),
            views: (x, y) => y.views - x.views || t(y) - t(x),
            recent: (x, y) => y.recent - x.recent || t(y) - t(x),
            title: (x, y) => String(x.b.title || '').localeCompare(String(y.b.title || '')),
            updated: (x, y) => new Date(y.b.updatedAt) - new Date(x.b.updatedAt),
        };
        rows.sort(sorters[sort] || sorters.newest);

        const page = rows.slice(start, start + limit);
        const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const badge = { live: '<span class="adm-badge adm-badge-live">Live</span>', scheduled: '<span class="adm-badge adm-badge-scheduled">Scheduled</span>', draft: '<span class="adm-badge adm-badge-draft">Draft</span>' };

        const data = page.map((r, index) => {
            const b = r.b;
            const hasTime = b.schedule && String(b.schedule).slice(0, 10) === b.date;
            const when = r.at ? BlogTime.formatIst(r.at, !!hasTime) : esc(b.date || '-');
            const live = `https://fantasyappdevelopment.com/blogs/${encodeURIComponent(r.slug)}`;
            return {
                newcount: `${start + index + 1}`,
                status: b.status,
                state: r.st,
                title: b.title,
                titleHtml: `<div class="adm-blog-cell">
                    ${b.image ? `<img src="/${esc(b.image)}" alt="" loading="lazy" class="adm-thumb">` : '<div class="adm-thumb adm-thumb-empty"></div>'}
                    <div class="adm-blog-meta">
                        <a class="adm-blog-title" href="/blog-preview?Id=${b._id}" title="Read the full blog">${esc(b.title)}</a>
                        <div class="adm-blog-slug">/${esc(r.slug)}</div>
                        ${b.description ? `<div class="adm-blog-desc">${esc(b.description)}</div>` : ''}
                    </div>
                </div>`,
                author: esc(b.author || '-'),
                date: `<div class="adm-date">${when}${hasTime ? ' <span class="adm-muted">IST</span>' : ''}</div>${badge[r.st]}
                       <div class="adm-muted small mt-1" title="Created in admin">Added ${BlogTime.formatIst(b.createdAt)}</div>`,
                views: `<div class="adm-views"><b>${r.views.toLocaleString('en-IN')}</b><span class="adm-muted small">${r.recent} in 30d</span></div>`,
                Action: `<div class="adm-actions">
                    <a class="adm-icon-btn" title="Read full blog" href="/blog-preview?Id=${b._id}"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></a>
                    <a class="adm-icon-btn" title="Edit" href="/editBlog?Id=${b._id}"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></a>
                    <a class="adm-icon-btn" title="Reading stats" href="/blog-analytics?slug=${encodeURIComponent(r.slug)}&range=all"><svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg></a>
                    ${r.st === 'live' ? `<a class="adm-icon-btn" title="Open on website" target="_blank" rel="noopener" href="${live}"><svg viewBox="0 0 24 24"><path d="M14 3h7v7"/><path d="M10 14L21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg></a>` : ''}
                    <a class="adm-icon-btn adm-icon-danger" title="Delete" href="javascript:void(0)" onclick="delete_sweet_alert('/deleteBlog?Id=${b._id}', 'Delete this blog?')"><svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg></a>
                </div>`
            };
        });

        return {
            status: true,
            draw: Number(q.draw) || 1,
            recordsTotal: totalRecords,
            recordsFiltered: rows.length,
            summary,
            authors: Array.from(authors).sort(),
            data
        };
    } catch (error) {
        console.log(error);
        return { status: false, message: error.message };
    }
};

exports.blog_preview = async (req) => {
    const b = await blogModel.findById(req.query.Id).lean();
    if (!b) return null;
    const slug = String(b.pageTitle || '').trim().toLowerCase();
    const [stats] = await blogReads.aggregate([
        { $match: { slug } },
        { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: "$visitor" }, seconds: { $sum: "$seconds" } } }
    ]);
    const text = String(b.additionalData || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text ? text.split(' ').length : 0;
    const at = BlogTime.publishAt(b);
    const hasTime = b.schedule && String(b.schedule).slice(0, 10) === b.date;
    return {
        blog: b,
        slug,
        state: BlogTime.blogState(b),
        publishText: at ? BlogTime.formatIst(at, !!hasTime) + (hasTime ? ' IST' : '') : (b.date || '-'),
        createdText: BlogTime.formatIst(b.createdAt),
        updatedText: BlogTime.formatIst(b.updatedAt),
        words,
        readMinutes: Math.max(1, Math.round(words / 220)),
        views: stats ? stats.views : 0,
        readers: stats ? stats.visitors.length : 0,
        avgSeconds: stats && stats.views ? Math.round(stats.seconds / stats.views) : 0,
    };
};
