const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getReviews, publishReviews, deleteReviews } = require("../controllers/reviewController");

const router = express.Router();

router.get("/", asyncHandler(getReviews));
router.put("/", asyncHandler(publishReviews));
router.delete("/", asyncHandler(deleteReviews));

module.exports = router;
