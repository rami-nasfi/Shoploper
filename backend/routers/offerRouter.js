const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getOffers, createOffer, updateOffer, deleteOffer, createCode, deleteCode } = require("../controllers/offerController");

const router = express.Router();

router.get("/", asyncHandler(getOffers));
router.post("/create", asyncHandler(createOffer));
router.post("/code", asyncHandler(createCode));
router.delete("/code/:id", asyncHandler(deleteCode));
router.put("/:id", asyncHandler(updateOffer));
router.delete("/:id", asyncHandler(deleteOffer));

module.exports = router;
