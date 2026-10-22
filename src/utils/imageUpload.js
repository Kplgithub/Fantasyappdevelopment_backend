const multer = require("multer");
const fs = require("fs");

// Only raster images. SVG is left out because it can carry scripts that run
// when the file is opened from our domain.
const MIME_EXTENSIONS = {
  "image/png": "png",
  "image/jpg": "jpg",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/jfif": "jpg",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/tiff": "tiff",
};

// The folder name comes from the form, so keep it to one plain folder inside public/.
const safeFolder = (name) => {
  const folder = String(name || "").replace(/[^a-zA-Z0-9_-]/g, "");
  return folder || "uploads";
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    req.body.typename = safeFolder(req.body.typename);
    const uploadPath = `public/${req.body.typename}`;
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Extension comes from the checked MIME type, never from the uploaded file name.
    cb(null, `${Date.now()}.${MIME_EXTENSIONS[file.mimetype]}`);
  },
});

const fileFilter = function (req, file, cb) {
  if (MIME_EXTENSIONS[file.mimetype]) {
    cb(null, true); // Accept the file
  } else {
    req.fileValidationError =
      "Only .png, .jpg, .jpeg, .webp, .jfif, .gif, .bmp, and .tiff formats are allowed!";
    return cb(null, false, req.fileValidationError); // Reject the file
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 10, // Limit file size to 10MB (adjustable)
  },
});

module.exports = { upload, safeFolder };
