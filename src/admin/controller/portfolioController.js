const portfolioServices = require("../service/portfolioService");
const portfolioModel = require("../../models/portfolioModel");
const portfolioCategoryModel = require("../../models/portfolioCategoryModel");
const moment = require("moment");
const mongoose = require("mongoose");
const config = require("../../config/const_credential");
const TechnologyModel = require("../../models/TechnologyModel");
const Redis = require('../../utils/redis');
class offerController {
  constructor() {
    return {
      addportfolio: this.addportfolio.bind(this),
      addportfolioData: this.addportfolioData.bind(this),
      viewAllportfolio: this.viewAllportfolio.bind(this),
      viewAllportfolioDataTable: this.viewAllportfolioDataTable.bind(this),
      editportfolio_page: this.editportfolio_page.bind(this),
      editOfferData: this.editOfferData.bind(this),
      deleteportfolio: this.deleteportfolio.bind(this),
    };
  }
  async addportfolio(req, res, next) {
    try {
      // Get technologies
      let techno = await TechnologyModel.aggregate([
        {
          "$group": {
            "_id": "$categorys",
            "technologies": {
              "$push": {
                "technologyName": "$technologyName",
                "technologyLogo": "$technologyLogo",
                "createdAt": "$createdAt",
                "updatedAt": "$updatedAt"
              }
            }
          }
        }
      ])
      
      // Get active portfolio categories
      let categories = await portfolioCategoryModel.find({ status: 'active' }).sort({ name: 1 });
      
      res.locals.message = req.flash();
      res.render("offers/addOffer", {
        sessiondata: req.session.data,
        msg: undefined,
        techno,
        categories,
      });

    } catch(error) {
      console.log(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/");
    }
  }
  async addportfolioData(req, res, next) {
    try {
      res.locals.message = req.flash();
      const addOfferData = await portfolioServices.addportfolioData(req);
      console.log("addOfferData////////////////////......",addOfferData)
      if (addOfferData.status == true) {
        req.flash("success", addOfferData.message);
        res.redirect("/view-all-portfolio");
      } else {
        // req.flash("error",addOfferData.message);
        res.render("offers/addOffer", {
          sessiondata: req.session.data,
          msg: addOfferData.message,
        });
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/add-portfolio");
    }
  }
  async viewAllportfolio(req, res, next) {
    try {
      res.locals.message = req.flash();
      res.render("offers/viewAllOffer", { sessiondata: req.session.data });
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/");
    }
  }
  async viewAllportfolioDataTable(req, res, next) {
  try {
    const limit = Number(req.body.length || req.query.length) || 10;
    const start = Number(req.body.start || req.query.start) || 0;
    const draw = Number(req.body.draw || req.query.draw) || 1;

    const conditions = {};

    const totalRecords = await portfolioModel.countDocuments({});
    const totalFiltered = await portfolioModel.countDocuments(conditions);

    const rows = await portfolioModel
      .find(conditions)
      .populate("category", "name")
      .skip(start)
      .limit(limit);

    const data = rows.map((item, index) => ({
      count: start + index + 1,
      title: item.title,
      description: item.description,
      domain: item.domain,
      technology: item.technology,
      category: item.category ? item.category.name : "No Category",
      image: item.image
        ? `<img src="/${item.image}" style="width:50px;height:50px;object-fit:cover;" />`
        : "No Image",
      action: `
        <a href="/editportfolio?offerId=${item._id}"
           class="btn btn-sm btn-primary w-35px h-35px text-uppercase">
           <i class="fas fa-pencil"></i>
        </a>

        <a onclick="delete_sweet_alert('/deleteportfolio?offerId=${item._id}', 'Are you sure you want to delete this data?')"
           class="btn btn-sm btn-danger w-35px h-35px text-uppercase">
           <i class="fas fa-trash-alt"></i>
        </a>
      `,
    }));

    return res.json({
      draw: draw,
      recordsTotal: totalRecords,
      recordsFiltered: totalFiltered,
      data,
    });

  } catch (error) {
    console.log(error);
    next(error);
  }
}
  async editportfolio_page(req, res, next) {
    try {
      res.locals.message = req.flash();
      const editportfolio = await portfolioServices.editportfolio_page(req);
      
      // Get active portfolio categories
      let categories = await portfolioCategoryModel.find({ status: 'active' }).sort({ name: 1 });

      if (editportfolio) {
        res.render("offers/editOffer", {
          sessiondata: req.session.data,
          data: editportfolio[0],
          categories,
          msg: undefined,
        });
      }
    } catch (error) {
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-portfolio");
    }
  }
  async editOfferData(req, res, next) {
    try {
      res.locals.message = req.flash();
      const editOfferData = await portfolioServices.editportfolioData(req);
      if (editOfferData.status == true) {
        req.flash("success", editOfferData.message);
        res.redirect("/view-all-portfolio");
      } else {
        req.flash("error", editOfferData.message);
        res.redirect(`/editportfolio?offerId=${req.body.offerId}`);
        // res.render('offers/editOffer', { sessiondata: req.session.data, data: editOfferData.data, msg: editOfferData.message });
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-portfolio");
    }
  }
  async deleteportfolio(req, res, next) {
    try {
      const deleteportfolio = await portfolioServices.deleteportfolio(req);
      if (deleteportfolio.status == true) {
        req.flash("success", deleteportfolio.message);
        res.redirect("/view-all-portfolio");
      } else {
        req.flash("error", deleteportfolio.message);
        res.redirect("/view-all-portfolio");
      }
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/view-all-portfolio");
    }
  }
}

module.exports = new offerController();
