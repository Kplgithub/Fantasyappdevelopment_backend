
const blogService = require('../service/blogService')

exports.blog_page = async (req, res, next) => {
    try {
        const category = await blogService.blogs_page(req);
        res.render("blogs/addBlog", {
            sessiondata: req.session.data,
            category
        });
    } catch (error) {
        console.log(error)
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
}

exports.addBlogData = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        const updatepoint = await blogService.add_blog_data(req);
        if (updatepoint.status == true) {
            req.flash("success", updatepoint.message);
            res.redirect("/view-blog-page");
        } else {
            req.flash("error", updatepoint.message);
            res.redirect("/blog");
        }
    } catch (error) {
        console.log(error)
        req.flash("error","Something went wrong");
        res.redirect("/blog");
    }
};


exports.viewBlog_page = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        res.render("blogs/viewBlog", {
            sessiondata: req.session.data,
        });
    } catch (error) {
        //  next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
}

exports.viewBlog_page_data = async (req, res, next) => {
    try {
        const result = await blogService.viewBlog_page_data(req, res);

        let json_data = JSON.stringify({
            recordsTotal: result.data.rows,
            recordsFiltered: result.data.totalFiltered,
            data: result.data.data,
        });

        res.send(json_data);

    } catch (error) {
        console.log(error)
        next(error);
    }
}

exports.edit_blog = async (req, res, next) => {
    try {
        console.log(req.query)
        const data = await blogService.edit_blog(req);
        if (data) {
            res.render("blogs/editBlog", {
                sessiondata: req.session.data,
                data: data.data,
                category: data.category,
            })
        } else {
            req.flash("error", "Something went wrong please try again");
            res.redirect("/showdashboard");
        }
    } catch (error) {
        console.log(error)
        // next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
};

exports.edit_blog_data = async (req, res, next) => {
    try {
        const data = await blogService.edit_blog_data(req);
        if (data.status == true) {
            res.redirect("/view-blog-page")
        } else {
            req.flash("error", "Something went wrong please try again");
            res.redirect("/showdashboard");
        }
    } catch (error) {
        console.log(error)
        // next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
};

exports.delete_blog_data = async (req, res, next) => {
    try {
        console.log(req.query)
        const data = await blogService.delete_blog_data(req);
        if (data.status == true) {
            res.redirect("/view-blog-page")
        } else {
            req.flash("error", "Something went wrong please try again");
            res.redirect("/showdashboard");
        }
    } catch (error) {
        console.log(error)
        // next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
};

exports.blog_Status_Change = async (req, res, next) => {
    try {
        const data = await blogService.blog_Status_Change(req);
        if (data.status == true) {
            req.flash("success", data.message);
            res.redirect("/view-blog-page")
        } else {
            req.flash("error", "Something went wrong please try again");
            res.redirect("/showdashboard");
        }
    } catch (error) {
        console.log(error)
        // next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
    }
}