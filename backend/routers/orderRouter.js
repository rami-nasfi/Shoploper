const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { getAllOrders, createOrder, updateOrder, deleteOrder } = require("../controllers/orderController");

const router = express.Router();

// The staff can create and follow orders, only the admin can delete them
router.get("/", asyncHandler(getAllOrders));
router.post("/create", asyncHandler(createOrder));
router.put("/:id", asyncHandler(updateOrder));
router.delete("/:id", requireAdmin, asyncHandler(deleteOrder));

module.exports = router;
