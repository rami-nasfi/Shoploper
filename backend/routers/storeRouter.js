const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { getMyStores, getCountries, createStore, updateStore } = require("../controllers/storeController");

const router = express.Router();

router.get("/", asyncHandler(getMyStores));
router.get("/countries", asyncHandler(getCountries));
router.post("/create", requireAdmin, asyncHandler(createStore));
router.put("/:id", asyncHandler(updateStore));

module.exports = router;
