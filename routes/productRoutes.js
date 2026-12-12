
const express = require("express");
const router = express.Router();

const Product = require("../models/Product");

const {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const {
    protect,
    sellerOnly
} = require("../middleware/authMiddleware");

// Get all products
router.get("/", getProducts);

// Get one product
router.get("/:id", getProduct);

// Add product
router.post("/", protect, sellerOnly, createProduct);

// Update product
router.put("/:id", protect, sellerOnly, updateProduct);

// Delete product
router.delete("/:id", protect, sellerOnly, deleteProduct);

module.exports = router;
