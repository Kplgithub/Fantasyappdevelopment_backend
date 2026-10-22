
const express = require("express");
const router = express.Router();
const multer = require("multer");

// The public contact form only sends text fields, so file uploads are not accepted here.
const formFields = multer();

router.use((req, res, next) => {
  console.log(`Route Hit: ${req.method} ${req.originalUrl}`);
  next();
});

const blogController = require("../controller/blogController");
const portfolioController = require('../controller/portfolioController');
const portfolioCategoryController = require('../controller/portfolioCategoryController');
const formController = require('../controller/formController');
const testimonialsController = require("../controller/testimonialsController");




router.get("/blogs", blogController.blogs);
router.get("/blog/:name", blogController.user_blogs);

router.get("/portfolio", portfolioController.portfolio);

router.get("/portfolio-categories", portfolioCategoryController.getPortfolioCategories);
router.post('/get-form-data',formFields.none(), formController.getFormData);
router.get("/testimonials", testimonialsController.testimonials)

module.exports = router;