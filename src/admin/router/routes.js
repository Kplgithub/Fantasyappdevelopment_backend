//Required Packages
const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const auth = require("../../middleware/adminauth");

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
const dashboardController = require('../controller/dashbordController');
const adminPanelController = require("../controller/adminController");
const categoryController = require('../controller/categoryController');
const formController = require('../controller/formController');
const portfolioController = require("../controller/portfolioController");
const portfolioCategoryController = require('../controller/portfolioCategoryController');
const testimonialsController = require("../controller/testimonialsController");

router.get("/", auth,  dashboardController.showdashboard);

//-------------------Blogs------------------

router.get("/blog", auth,  blogController.blog_page);
router.post("/add-blog-data",auth,upload.single("image"),blogController.addBlogData,);
router.get("/view-blog-page", auth, blogController.viewBlog_page);
router.post("/view-blog-page-data", auth, blogController.viewBlog_page_data);
router.get("/editBlog", auth, blogController.edit_blog);
router.post("/editBlog-data",auth,upload.single("image"),blogController.edit_blog_data,);
router.get("/deleteBlog", auth, blogController.delete_blog_data);
router.post("/blog-status-change", auth, blogController.blog_Status_Change);
router.get("/login-admin", adminPanelController.loginAdminPage);
router.post("/login-admin-data", adminPanelController.loginAdminData);

// -----------CATEGORYS-------------------------

router.get("/add-Category", auth,  categoryController.addCategory);
router.post("/add-Category-Data",auth,upload.single("image"),categoryController.addCategoryData,);
router.get("/view-all-category",auth,categoryController.viewAllCategory);
router.post("/view-all-category-data",auth,categoryController.viewAllCategoryData);
router.get("/edit-category", auth,  categoryController.editCategory);
router.post("/edit-category-Data",auth,upload.single("image"),categoryController.editCategoryData,);
router.get("/delete-category", auth,  categoryController.deleteCategory);


// -------------------------form Data------------------------

router.get("/view_all_form_request", auth, formController.viewallFormRequest);
router.post("/view_formData", auth, formController.viewAllformDataDatatable);
// New routes for lead assignment
router.post("/assign-lead", formController.assignLeadToAdmin);
router.get("/get-admins", formController.getAdminsList);
router.get("/assignLeadPage", auth, formController.assignLeadPage);
router.post("/assignLeadDatatable", auth, formController.assignLeadDatatable);


// -----------------------Portfolio----------------------------

router.get("/add-portfolio", auth,  portfolioController.addportfolio);
router.post("/add-portfolio-data",auth,upload.single("image"),portfolioController.addportfolioData);
router.get("/view-all-portfolio",auth,portfolioController.viewAllportfolio);
router.post("/viewAllportfolio-data-table",auth,portfolioController.viewAllportfolioDataTable);
router.get("/editportfolio",auth,portfolioController.editportfolio_page,);
router.post("/edit-portfolio-data",auth,upload.single("image"),portfolioController.editOfferData,);
router.get("/deleteportfolio", auth, portfolioController.deleteportfolio);

// -----------------------Portfolio Categories----------------------------

router.get("/add-portfolio-category",auth,portfolioCategoryController.addCategoryPage,);
router.post("/add-portfolio-category",auth,portfolioCategoryController.addCategory,);
router.get("/view-all-portfolio-categories",auth,portfolioCategoryController.viewAllCategories,);
router.post("/view-all-portfolio-categories-data-table",auth,portfolioCategoryController.viewAllCategoriesDataTable,);
router.get("/edit-portfolio-category",auth,portfolioCategoryController.editCategoryPage,);
router.post("/edit-portfolio-category",auth,portfolioCategoryController.editCategory);
router.get("/delete-portfolio-category",auth,portfolioCategoryController.deleteCategory);
router.get("/get-active-portfolio-categories",auth,portfolioCategoryController.getActiveCategories);


//-------------------Testimonials------------------

router.get("/testimonials",auth, testimonialsController.testimonials_page);
router.post("/add-testimonials-data",auth, upload.single("image"),testimonialsController.addTestimonialsData);
router.get("/view-testimonials-page",auth,testimonialsController.viewTestimonials_page);
router.post("/view-testimonials-page-data",auth,testimonialsController.viewTestimonials_page_data);
router.get("/editTestimonials", auth, testimonialsController.edit_testimonials);
router.post("/editTestimonials-data",auth,upload.single("image"),testimonialsController.edit_testimonials_data,);
router.get("/deleteTestimonials",auth,testimonialsController.delete_testimonials_data);



module.exports = router;