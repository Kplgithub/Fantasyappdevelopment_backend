
const express = require("express");
const router = express.Router();
const multer = require("multer");

const portfolioServices = require("../services/portfolioServices");
const portfolioCategoryServices = require("../services/portfolioCategoryServices");
const blogController = require("../controller/blogController");

const fs = require("fs")
const path = require("path")


router.get("/blogs", blogController.blogs);
router.get("/blog/:name", blogController.user_blogs);
router.get('/blog.html', pageController.blog);