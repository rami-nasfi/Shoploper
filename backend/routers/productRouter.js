const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const multerUpload = require("../middlewares/multer");
const { getAllProducts, createProduct, deleteProduct, updateProduct, updateStatus, getOneProduct } = require("../controllers/productController");

const router = express.Router();

router.get("/", asyncHandler(getAllProducts));
router.get("/:id", asyncHandler(getOneProduct));
router.post("/create", multerUpload.array("images", 8), asyncHandler(createProduct));
router.put("/:id/status", asyncHandler(updateStatus));
router.put("/:id", multerUpload.array("images", 8), asyncHandler(updateProduct));
router.delete("/:id", asyncHandler(deleteProduct));

module.exports = router;
