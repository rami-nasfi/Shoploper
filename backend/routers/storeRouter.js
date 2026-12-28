const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { getMyStores, getCountries, createStore, updateStore, openStore, addZone, deleteZone, getVisitorsNow } = require("../controllers/storeController");

const router = express.Router();

router.get("/", asyncHandler(getMyStores));
router.get("/countries", asyncHandler(getCountries));
router.post("/create", requireAdmin, asyncHandler(createStore));
router.put("/:id", asyncHandler(updateStore));
router.put("/:id/open", asyncHandler(openStore));
router.get("/:id/visitors", asyncHandler(getVisitorsNow));
router.post("/:id/zone", asyncHandler(addZone));
router.delete("/:id/zone/:zoneID", asyncHandler(deleteZone));

module.exports = router;
