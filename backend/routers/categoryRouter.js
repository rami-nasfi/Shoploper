const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const multerUpload = require("../middlewares/multer");
const requireAdmin = require("../middlewares/requireAdmin");
const {
  getAllCategories,
  createCategory,
  deleteCategory,
  updateCategory,
  getOneCategory,
  getAllCat,
} = require("../controllers/categoryController");

const router = express.Router();

router.get("/", asyncHandler(getAllCategories));
router.get("/select/:storeID", asyncHandler(getAllCat));
router.get("/:id", asyncHandler(getOneCategory));
router.post("/create", requireAdmin, multerUpload.single("image"), asyncHandler(createCategory));
router.put("/:id", requireAdmin, multerUpload.single("image"), asyncHandler(updateCategory));
router.delete("/:id", requireAdmin, asyncHandler(deleteCategory));

module.exports = router;
