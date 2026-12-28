const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const multerUpload = require("../middlewares/multer");
const requireAdmin = require("../middlewares/requireAdmin");
const { getAllProducts, createProduct, deleteProduct, updateProduct, getOneProduct } = require("../controllers/productController");

const router = express.Router();

router.get("/", asyncHandler(getAllProducts));
router.get("/:id", asyncHandler(getOneProduct));
router.post("/create", requireAdmin, multerUpload.array("images", 10), asyncHandler(createProduct));
router.put("/:id", requireAdmin, multerUpload.array("images", 10), asyncHandler(updateProduct));
router.delete("/:id", requireAdmin, asyncHandler(deleteProduct));

module.exports = router;
