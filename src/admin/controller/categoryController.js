const categoryServices = require("../service/categoryServices");
const mongoose = require("mongoose");
const categoryModel = require("../../models/categorymodel");
const Redis = require('../../utils/redis');
request = require("request");
class adminPanelController {
  constructor() {
    return {
      addCategory: this.addCategory.bind(this),
      addCategoryData: this.addCategoryData.bind(this),
      viewAllCategory: this.viewAllCategory.bind(this),
      viewAllCategoryData: this.viewAllCategoryData.bind(this),
      editCategory: this.editCategory.bind(this),
      editCategoryData: this.editCategoryData.bind(this),
      deleteCategory: this.deleteCategory.bind(this),
    };
  }



async addCategory(req, res, next) {
    try {
      res.locals.message = req.flash();
      // let emailId=req.session.emailId;
      let adminId = "0";
      res.render("banner/addSideBanner", {
        sessiondata: req.session.data,
        adminId,
      });
    } catch (error) {
      //  next(error);
      console.log(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/");
    }
  }
  async addCategoryData(req, res, next) {
    try {
      res.locals.message = req.flash();
      // console.log("banner body............",req.body,req.file);
      const addBanner = await categoryServices.addCategory(req);
      // console.log("addBanner...controller",addBanner)

      if (addBanner) {
        res.redirect("/view-all-category");
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/add-Category");
    }
  }
  async viewAllCategory(req, res, next) {
    try {
      res.locals.message = req.flash();
      res.render("banner/viewSideBanner", {
        sessiondata: req.session.data,
      });
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/");
    }
  }
 async viewAllCategoryData(req, res, next) {
  try {
    let limit = Number(req.body.length || req.query.length) || 10;
    let start = Number(req.body.start || req.query.start) || 0;
    let draw = Number(req.body.draw || req.query.draw) || 1;

    let conditions = {};

    const totalRecords = await categoryModel.countDocuments({});
    const totalFiltered = await categoryModel.countDocuments(conditions);

    const rows = await categoryModel
      .find(conditions)
      .skip(start)
      .limit(limit);

    const data = rows.map((item, index) => ({
      newcount: `${start + index + 1}`,
      type: item.type,
      Action: `
        <a class="btn btn-sm text-uppercase mr-2 btn-primary w-35px h-35px"
           title="Edit"
           href="/edit-category?Id=${item._id}">
          <i class="fas fa-pencil" aria-hidden="true"></i>
        </a>

        <a class="btn btn-sm text-uppercase mr-2 btn-danger w-35px h-35px"
           onclick="delete_sweet_alert('/delete-category?Id=${item._id}', 'Are you sure you want to delete this data?')"
           title="Delete">
          <i class="fal fa-trash-alt"></i>
        </a>
      `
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
  async editCategory(req, res, next) {
    try {
      res.locals.message = req.flash();
      // let emailId=req.session.emailId;
      let adminId = "0";
      const editSideBannerData = await categoryServices.editCategory(req);
      // console.log("editSideBanner........",editSideBannerData);
      if (editSideBannerData) {
        res.render("banner/editSideBanner", {
          sessiondata: req.session.data,
          data: editSideBannerData,
          adminId,
        });
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-category-data");
    }
  }
  async editCategoryData(req, res, next) {
    try {
      res.locals.message = req.flash();
      const editBanner = await categoryServices.editCategoryData(req);
      if (editBanner) {
        res.redirect("/view-all-category");
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-category-data");
    }
  }
  async deleteCategory(req, res, next) {
    try {
      res.locals.message = req.flash();
      const deleteData = await categoryServices.deleteCategory(req);
      if (deleteData) {
        res.redirect("/view-all-category");
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-category-data");
    }
  }

}


module.exports = new adminPanelController();