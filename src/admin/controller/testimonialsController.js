const testimonialsModel = require('../../models/testimonialsModel');
const testimonialsServices = require('../service/testimonialsServices')
const Redis = require('../../utils/redis');
class testimonialsController {
  constructor() {
    return {
    testimonials_page: this.testimonials_page.bind(this),
    addTestimonialsData: this.addTestimonialsData.bind(this),
    viewTestimonials_page: this.viewTestimonials_page.bind(this),
    viewTestimonials_page_data: this.viewTestimonials_page_data.bind(this),
    edit_testimonials: this.edit_testimonials.bind(this),
    edit_testimonials_data: this.edit_testimonials_data.bind(this),
    delete_testimonials_data: this.delete_testimonials_data.bind(this),
   
    };
  }



  async testimonials_page(req, res, next) {
    try {
      res.render("testimonials/addTestimonials", {
        sessiondata: req.session.data,
      });
    } catch (error) {
      req.flash("error", "Something went wrong please try again");
      res.redirect("/showdashboard");
    }
  }
  async addTestimonialsData(req, res, next) {
    try {
      res.locals.message = req.flash();
      const updatepoint = await testimonialsServices.add_testimonials_data(req);
      console.log(updatepoint, "updatepoint");
      if (updatepoint.status == true) {
        req.flash("success", updatepoint.message);
        res.redirect("/view-testimonials-page");
      } else {
        req.flash("error", updatepoint.message);
        res.redirect("/testimonials");
      }
    } catch (error) {
      console.log(error)
      next(error);
    }
  }


  async viewTestimonials_page(req, res, next) {
    try {
      res.locals.message = req.flash();
      res.render("testimonials/viewTestimonials", {
        sessiondata: req.session.data,
      });
    } catch (error) {
      //  next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/showdashboard");
    }
  }


  async viewTestimonials_page_data(req, res, next) {
  try {
    const limit = parseInt(req.body.length || req.query.length) || 10;
    const start = parseInt(req.body.start || req.query.start) || 0;
    const draw = parseInt(req.body.draw || req.query.draw) || 1;

    const conditions = {};

    const totalRecords = await testimonialsModel.countDocuments({});
    const totalFiltered = await testimonialsModel.countDocuments(conditions);

    const rows = await testimonialsModel
      .find(conditions)
      .skip(start)
      .limit(limit);

    const data = rows.map((doc, index) => ({
      newcount: `${start + index + 1}`,
      author: doc.author,
      authorPost: doc.authorPost,
      image: doc.image
        ? `<img src="/${doc.image}" class="w-80px h-80px rounded-full shadow border border-primary">`
        : "",
      title: doc.title,
      description: doc.description,
      Action: `
        <a class="btn btn-sm text-uppercase mr-2 btn-primary w-35px h-35px"
           title="Edit"
           href="/editTestimonials?Id=${doc._id}">
          <i class="fas fa-pencil"></i>
        </a>

        <a class="btn btn-sm text-uppercase mr-2 btn-danger w-35px h-35px"
           onclick="delete_sweet_alert('/deleteTestimonials?Id=${doc._id}',
           'Are you sure you want to delete this data?')"
           title="Delete">
          <i class="fal fa-trash-alt"></i>
        </a>
      `,
    }));

    res.json({
      draw: draw,
      recordsTotal: totalRecords,
      recordsFiltered: totalFiltered,
      data,
    });

  } catch (error) {
    next(error);
  }
}


  async edit_testimonials(req, res, next) {
    try {
    //   console.log(req.query)
      const data = await testimonialsServices.edit_testimonials(req);
      if (data) {
        res.render("testimonials/editTestimonials", {
          sessiondata: req.session.data,
          data: data.data,
          category: data.category,
        })
      } else {
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
      }
    } catch (error) {
    //   console.log(error)
      // next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/showdashboard");
    }
  }

  async edit_testimonials_data(req, res, next) {
    try {
    //   console.log(req.query)
      const data = await testimonialsServices.edit_testimonial_data(req);
      if (data.status == true) {
        res.redirect("/view-testimonials-page")
      } else {
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
      }
    } catch (error) {
    //   console.log(error)
      // next(error);
      req.flash("error", "Something went wrong please try again");
      res.redirect("/showdashboard");
    }
  }
  async delete_testimonials_data(req, res, next) {
    try {
      const data = await testimonialsServices.delete_testimonials_data(req);
      if (data.status == true) {
        res.redirect("/view-testimonials-page")
      } else {
        req.flash("error", "Something went wrong please try again");
        res.redirect("/showdashboard");
      }
    } catch (error) {
      req.flash("error", "Something went wrong please try again");
      res.redirect("/showdashboard");
    }
  }
}
module.exports = new testimonialsController();
