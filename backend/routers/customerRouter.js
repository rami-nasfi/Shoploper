const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requireAdmin = require("../middlewares/requireAdmin");
const { getAllCustomers, getOneCustomer, createCustomer, updateCustomer, deleteCustomer } = require("../controllers/customerController");

const router = express.Router();

// The staff can add and edit customers, only the admin can delete them
router.get("/", asyncHandler(getAllCustomers));
router.get("/:id", asyncHandler(getOneCustomer));
router.post("/create", asyncHandler(createCustomer));
router.put("/:id", asyncHandler(updateCustomer));
router.delete("/:id", requireAdmin, asyncHandler(deleteCustomer));

module.exports = router;
