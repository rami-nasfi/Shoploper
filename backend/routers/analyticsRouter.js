const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getOverview, getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

router.get("/:storeID", asyncHandler(getAnalytics));
router.get("/:storeID/overview", asyncHandler(getOverview));

module.exports = router;
