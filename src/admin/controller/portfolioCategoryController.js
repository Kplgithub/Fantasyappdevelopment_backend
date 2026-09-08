const portfolioCategoryService = require("../service/portfolioCategoryService");
const portfolioCategoryModel = require("../../models/portfolioCategoryModel");

class portfolioCategoryController {
    constructor() {
        return {
            addCategoryPage: this.addCategoryPage.bind(this),
            addCategory: this.addCategory.bind(this),
            viewAllCategories: this.viewAllCategories.bind(this),
            viewAllCategoriesDataTable: this.viewAllCategoriesDataTable.bind(this),
            editCategoryPage: this.editCategoryPage.bind(this),
            editCategory: this.editCategory.bind(this),
            deleteCategory: this.deleteCategory.bind(this),
            getActiveCategories: this.getActiveCategories.bind(this),
        };
    }

    async addCategoryPage(req, res, next) {
        try {
            res.locals.message = req.flash();
            res.render("portfolioCategory/addCategory", {
                sessiondata: req.session.data,
                msg: undefined,
            });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/");
        }
    }

    async addCategory(req, res, next) {
        try {
            res.locals.message = req.flash();
            const result = await portfolioCategoryService.addCategory(req);
            
            if (result.status) {
                req.flash("success", result.message);
                res.redirect("/view-all-portfolio-categories");
            } else {
                res.render("portfolioCategory/addCategory", {
                    sessiondata: req.session.data,
                    msg: result.message,
                });
            }
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/add-portfolio-category");
        }
    }

    async viewAllCategories(req, res, next) {
        try {
            res.locals.message = req.flash();
            res.render("portfolioCategory/viewAllCategories", { 
                sessiondata: req.session.data 
            });
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/");
        }
    }

    async viewAllCategoriesDataTable(req, res, next) {
    try {
        const limit = Number(req.body.length || req.query.length) || 10;
        const start = Number(req.body.start || req.query.start) || 0;
        const draw = Number(req.body.draw || req.query.draw) || 1;

        const conditions = {};

        const totalRecords = await portfolioCategoryModel.countDocuments({});
        const totalFiltered = await portfolioCategoryModel.countDocuments(conditions);

        const rows = await portfolioCategoryModel
            .find(conditions)
            .sort({ createdAt: -1 })
            .skip(start)
            .limit(limit);

        const data = rows.map((item, index) => ({
            count: start + index + 1,
            categoryId: item.categoryId,
            name: item.name,
            description: item.description,
            status: item.status,
            createdAt: new Date(item.createdAt).toLocaleDateString(),
            action: `
                <a href="/edit-portfolio-category?categoryId=${item._id}"
                   class="btn btn-sm btn-primary w-35px h-35px text-uppercase">
                    <i class="fas fa-pencil"></i>
                </a>

                <a onclick="delete_sweet_alert('/delete-portfolio-category?categoryId=${item._id}', 'Are you sure you want to delete this category?')"
                   class="btn btn-sm btn-danger w-35px h-35px text-uppercase">
                    <i class="fas fa-trash-alt"></i>
                </a>
            `,
        }));

        return res.json({
            draw: draw,
            recordsTotal: totalRecords,
            recordsFiltered: totalFiltered,
            data
        });

    } catch (error) {
        console.log(error);
        next(error);
    }
}

    async editCategoryPage(req, res, next) {
        try {
            res.locals.message = req.flash();
            const result = await portfolioCategoryService.getCategoryById(req);
            
            if (result.status) {
                res.render("portfolioCategory/editCategory", {
                    sessiondata: req.session.data,
                    data: result.data,
                    msg: undefined,
                });
            } else {
                req.flash("error", result.message);
                res.redirect("/view-all-portfolio-categories");
            }
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/view-all-portfolio-categories");
        }
    }

    async editCategory(req, res, next) {
        try {
            res.locals.message = req.flash();
            const result = await portfolioCategoryService.editCategory(req);
            
            if (result.status) {
                req.flash("success", result.message);
                res.redirect("/view-all-portfolio-categories");
            } else {
                req.flash("error", result.message);
                res.redirect(`/edit-portfolio-category?categoryId=${req.body.categoryId}`);
            }
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/view-all-portfolio-categories");
        }
    }

    async deleteCategory(req, res, next) {
        try {
            const result = await portfolioCategoryService.deleteCategory(req);
            
            if (result.status) {
                req.flash("success", result.message);
            } else {
                req.flash("error", result.message);
            }
            res.redirect("/view-all-portfolio-categories");
        } catch (error) {
            console.log(error);
            req.flash("error", "Something went wrong please try again");
            res.redirect("/view-all-portfolio-categories");
        }
    }

    async getActiveCategories(req, res, next) {
        try {
            const result = await portfolioCategoryService.getActiveCategories(req);
            res.json(result);
        } catch (error) {
            console.log(error);
            res.status(500).json({ status: false, message: "Something went wrong" });
        }
    }
}

module.exports = new portfolioCategoryController();
