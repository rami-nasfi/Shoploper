const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { getMyStores, createStore } = require("../controllers/storeController");

const router = express.Router();

router.get("/", asyncHandler(getMyStores));
router.post("/create", requireAdmin, asyncHandler(createStore));

module.exports = router;
