const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const requirePlatformAdmin = require("../middlewares/requirePlatformAdmin");
const { getPlatform, getUsers, suspendUser, getStores } = require("../controllers/adminController");

const router = express.Router();

router.use(requirePlatformAdmin);
router.get("/", asyncHandler(getPlatform));
router.get("/user", asyncHandler(getUsers));
router.put("/user/:id", asyncHandler(suspendUser));
router.get("/store", asyncHandler(getStores));

module.exports = router;
