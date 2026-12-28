const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const requireAdmin = require("../middlewares/requireAdmin");
const { signupUser, loginUser, getStaff, createStaff, deleteStaff } = require("../controllers/userController");

const router = express.Router();

router.post("/signup", asyncHandler(signupUser));
router.post("/login", asyncHandler(loginUser));
router.get("/store/:storeID", auth, requireAdmin, asyncHandler(getStaff));
router.post("/staff", auth, requireAdmin, asyncHandler(createStaff));
router.delete("/staff/:id", auth, requireAdmin, asyncHandler(deleteStaff));

module.exports = router;
