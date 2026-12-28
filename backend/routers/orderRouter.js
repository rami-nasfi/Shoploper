const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getAllOrders, getOneOrder, createOrder, updateOrder, deleteOrder, exportOrders } = require("../controllers/orderController");

const router = express.Router();

router.get("/", asyncHandler(getAllOrders));
router.get("/export", asyncHandler(exportOrders));
router.get("/:id", asyncHandler(getOneOrder));
router.post("/create", asyncHandler(createOrder));
router.put("/:id", asyncHandler(updateOrder));
router.delete("/:id", asyncHandler(deleteOrder));

module.exports = router;
