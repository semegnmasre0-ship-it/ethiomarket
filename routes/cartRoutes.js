
const express = require("express");
const router = express.Router();

const {
    addToCart,
    getCart,
    updateCartItem,
    removeFromCart
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

// All cart routes require customer login
router.use(protect);

// View cart
router.get("/", getCart);

// Add product
router.post("/add", addToCart);

// Update quantity
router.put("/update/:itemId", updateCartItem);

// Remove product
router.delete("/remove/:itemId", removeFromCart);

module.exports = router;
