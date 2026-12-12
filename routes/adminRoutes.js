
const express = require("express");
const router = express.Router();

// Import admin controller functions
const {
    getDashboardStats,
    getAllUsers,
    getAllOrders,
    updateOrderStatus,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/adminController");

// Import authentication middleware
const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Protect all admin routes
router.use(protect, adminOnly);

// =====================================
// DASHBOARD STATISTICS
// =====================================
router.get("/stats", getDashboardStats);

// =====================================
// USER MANAGEMENT
// =====================================
router.get("/users", getAllUsers);

// =====================================
// ORDER MANAGEMENT
// =====================================
router.get("/orders", getAllOrders);

router.put(
    "/orders/:id/status",
    updateOrderStatus
);

// =====================================
// PRODUCT MANAGEMENT
// =====================================

// Create a new product
router.post(
    "/products",
    createProduct
);

// Update an existing product
router.put(
    "/products/:id",
    updateProduct
);

// Delete a product
router.delete(
    "/products/:id",
    deleteProduct
);

// Export router
module.exports = router;
