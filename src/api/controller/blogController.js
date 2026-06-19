
const blogs = require("../../models/blogModel");
const Redis = require('../../utils/redis');

exports.blogs = async (req, res, next) => {
    try {

        let keyname = `blogs`
        let data = await Redis.getkeydata(keyname);
        // let getseries;
        // Get system's local timezone (where server is running)
        let systemTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        let todayLocal = new Date().toLocaleString("en-GB", { timeZone: systemTimeZone });
        let [day, month, year] = todayLocal.split(",")[0].split("/");
        let todayStr = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

        if (!data) {
            data = await blogs.find({
                status: "checked",
                date: { $lte: todayStr }
            }, {
                additionalData: 0,
                meta: 0,
            })
                .sort({ createdAt: -1 })
                .limit(3); // Only get the latest blog

            if (data.length > 0) {
                let redisdata = await Redis.setkeydata(keyname, data, 60 * 60 * 4);
            }
        }

        if (res) {
            res.json({
                status: true,
                success: true,
                data
            })
        } else {
            return {
                status: true,
                success: true,
                data
            }
        }
    } catch (error) {
        console.log("error", error);
        if (res) {
            next();
        } else {
            return {
                status: false,
                success: false,
                message: error.message,
            }
        }
    }
}

exports.user_blogs = async (req, res, next) => {
    try {
        const services = await servicesDetailsController.services();
        const portfolio = await portfolioServices.portfolio();
        const industry = await this.industry();
        const testimonials = await testimonialsController.testimonials();
        const solution = await this.solution();
        const recenetBlogs = await this.recenetBlogs();
        const blogId = req.params.name;
        let keyname = `blogs-${blogId}`
        let data = await Redis.getkeydata(keyname);
        const recent_added = await blogs.find({
            pageTitle: 1,
            title: 1,
        })
        // let data 
        // let getseries;
        if (!data) {
            data = await blogs.findOne({ pageTitle: blogId })


            if (data) {
                let redisdata = Redis.setkeydata(keyname, data, 60 * 60 * 4);
            }
        }
        if (!data) {
            return res.redirect("/page-not-found")
        }
        return res.render("blogs", {
            data,
            recent_added,
            services, portfolio, industry, testimonials, solution, blog: recenetBlogs.data
        })
    } catch (error) {
        next();
        console.log("error", error);
    }
};

exports.blog = async (req, res) => {
    const { services, portfolio, industry, testimonials, solution } = await this.headerContent();
    try {
        const page = parseInt(req?.query.page) || 1;
        const limit = parseInt(req?.query.limit) || 20;
        const skip = (page - 1) * limit;

        const keyname = `blogs_page_${page}_limit_${limit}`;
        let data = await Redis.getkeydata(keyname);

        if (!data) {
            // Get total count separately to calculate pages (only published)
            const totalCount = await blogs.countDocuments({ status: "checked" });
            let systemTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            let todayLocal = new Date().toLocaleString("en-GB", { timeZone: systemTimeZone });
            let [day, month, year] = todayLocal.split(",")[0].split("/");
            let todayStr = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
            // Fetch paginated blogs (only published)
            const blogData = await blogs.find({
                status: "checked",
                date: { $lte: todayStr }
            }, {
                additionalData: 0,
                meta: 0
            }).sort({ createdAt: -1 }).skip(skip).limit(limit);

            data = {
                blogs: blogData,
                total: totalCount,
                currentPage: page,
                totalPages: Math.ceil(totalCount / limit)
            };


            if (blogData.length > 0) {
                await Redis.setkeydata(keyname, data, 60 * 60 * 4); // cache for 4 hours
            }
        }
        res.render("blog", {
            data, services, portfolio, industry, testimonials, solution
        })
    } catch (error) {
        res.redirect("/")
    }
}