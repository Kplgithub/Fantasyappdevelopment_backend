
const express = require("express");
const router = express.Router();
const multer = require("multer");

// The public contact form only sends text fields, so file uploads are not accepted here.
const formFields = multer();

router.use((req, res, next) => {
  // Read-tracking pings arrive every few seconds per reader; keep them out of the logs.
  if (req.path === "/blog-read") return next();
  console.log(`Route Hit: ${req.method} ${req.originalUrl}`);
  next();
});

const blogController = require("../controller/blogController");
const portfolioController = require('../controller/portfolioController');
const portfolioCategoryController = require('../controller/portfolioCategoryController');
const formController = require('../controller/formController');
const testimonialsController = require("../controller/testimonialsController");
const blogReadController = require("../controller/blogReadController");
const mathCaptcha = require("../utils/mathCaptcha");




router.get("/blogs", blogController.blogs);
router.get("/blog/:name", blogController.user_blogs);
// Blog read tracking: the website sends views, reading time and scroll depth here.
router.post("/blog-read", express.text({ type: "*/*", limit: "2kb" }), blogReadController.track);

router.get("/portfolio", portfolioController.portfolio);

router.get("/portfolio-categories", portfolioCategoryController.getPortfolioCategories);
router.get('/form-captcha', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(mathCaptcha.newChallenge());
});
router.post('/get-form-data',formFields.none(), formController.getFormData);
router.get("/testimonials", testimonialsController.testimonials)

module.exports = router;