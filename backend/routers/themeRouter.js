const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const multerUpload = require("../middlewares/multer");
const { themeData, updateTheme, updateLogo } = require("../controllers/themeController");

const router = express.Router();

router.get("/:storeID", asyncHandler(themeData));
router.put("/:storeID", asyncHandler(updateTheme));
router.put("/:storeID/logo", multerUpload.single("logo"), asyncHandler(updateLogo));

module.exports = router;
