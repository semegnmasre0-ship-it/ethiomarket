
const express = require("express");
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getOrder
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");

// All order routes require customer login
router.use(protect);

// Place an order
router.post("/", createOrder);

// Get logged-in customer's order history
router.get("/my-orders", getMyOrders);

// Get one order by ID
router.get("/:id", getOrder);

module.exports = router;
