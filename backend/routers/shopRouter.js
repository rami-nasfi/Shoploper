const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getShop, getShopProducts, getShopProduct } = require("../controllers/shopController");

const router = express.Router();

router.get("/:name", asyncHandler(getShop));
router.get("/:name/product", asyncHandler(getShopProducts));
router.get("/:name/product/:id", asyncHandler(getShopProduct));

module.exports = router;
