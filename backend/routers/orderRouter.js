const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getAllOrders, createOrder, updateOrder, deleteOrder } = require("../controllers/orderController");

const router = express.Router();

router.get("/", asyncHandler(getAllOrders));
router.post("/create", asyncHandler(createOrder));
router.put("/:id", asyncHandler(updateOrder));
router.delete("/:id", asyncHandler(deleteOrder));

module.exports = router;
