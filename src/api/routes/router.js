
const express = require("express");
const router = express.Router();
const multer = require("multer");


const blogController = require("../controller/blogController");
const portfolioController = require('../controller/portfolioController');
const portfolioCategoryController = require('../controller/portfolioCategoryController');
const formController = require('../controller/formController');
const testimonialsController = require("../controller/testimonialsController");

const fs = require("fs")
const path = require("path")


router.get("/blogs", blogController.blogs);
router.get("/blog/:name", blogController.user_blogs);

router.get("/portfolio", portfolioController.portfolio);

router.get("/portfolio-categories", portfolioCategoryController.getPortfolioCategories);
router.post('/get-form-data', formController.getFormData);
router.get("/testimonials", testimonialsController.testimonials)

module.exports = router;