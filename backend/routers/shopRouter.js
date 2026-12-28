const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getShop, getShopProducts, getShopProduct, addVisit } = require("../controllers/shopController");
const { getCart, createShopOrder } = require("../controllers/checkoutController");

const router = express.Router();

router.get("/:name", asyncHandler(getShop));
router.get("/:name/product", asyncHandler(getShopProducts));
router.get("/:name/product/:id", asyncHandler(getShopProduct));
router.post("/:name/visit", asyncHandler(addVisit));
router.post("/:name/cart", asyncHandler(getCart));
router.post("/:name/order", asyncHandler(createShopOrder));

module.exports = router;
