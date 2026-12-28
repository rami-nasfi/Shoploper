const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { themeData, updateTheme } = require("../controllers/themeController");

const router = express.Router();

router.get("/:storeID", asyncHandler(themeData));
router.put("/:storeID", requireAdmin, asyncHandler(updateTheme));

module.exports = router;
