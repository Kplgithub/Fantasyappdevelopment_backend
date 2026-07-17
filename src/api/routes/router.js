
const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs")
const path = require("path");


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    console.log(req.body);
    const uploadPath = `public/${req.body.typename}`;
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    console.log(req.file);
    let exe = file.originalname.split(".").pop();
    let filename = `${Date.now()}.${exe}`;
    cb(null, filename);
  },
});

const fileFilter = function (req, file, cb) {
  // Define allowed MIME types for images
  const allowedMimeTypes = [
    "image/png",
    "image/jpg",
    "image/jpeg",
    "image/svg+xml",
    "image/webp",
    "image/jfif",
    "image/gif",
    "image/bmp",
    "image/tiff",
  ];

  // Check if the file's MIME type is in the allowed list
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true); // Accept the file
  } else {
    req.fileValidationError =
      "Only .png, .jpg, .jpeg, .svg, .webp, .jfif, .gif, .bmp, and .tiff formats are allowed!";
    return cb(null, false, req.fileValidationError); // Reject the file
  }
};

// Configure Multer with storage and file filter
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 10, // Limit file size to 10MB (adjustable)
  },
});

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
router.post('/get-form-data',upload.single("image"), formController.getFormData);
router.get("/testimonials", testimonialsController.testimonials)

module.exports = router;