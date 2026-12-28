const multer = require("multer");
const HttpError = require("../utils/httpError");

const storage = multer.diskStorage({
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}`);
  },
});

const multerUpload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new HttpError(400, "Only images are allowed"));
  },
});

module.exports = multerUpload;
