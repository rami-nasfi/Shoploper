const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getAllCustomers, getOneCustomer, createCustomer, updateCustomer, deleteCustomer } = require("../controllers/customerController");

const router = express.Router();

router.get("/", asyncHandler(getAllCustomers));
router.get("/:id", asyncHandler(getOneCustomer));
router.post("/create", asyncHandler(createCustomer));
router.put("/:id", asyncHandler(updateCustomer));
router.delete("/:id", asyncHandler(deleteCustomer));

module.exports = router;
