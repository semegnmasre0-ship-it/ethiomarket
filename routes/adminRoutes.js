
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
    getAllUsers,
    getAllOrders,
    updateOrderStatus,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/adminController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// =====================================
// ADMIN SECURITY
// All routes require admin authentication
// =====================================

router.use(protect, adminOnly);

// =====================================
// DASHBOARD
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

router.put("/orders/:id/status", updateOrderStatus);

// =====================================
// PRODUCT MANAGEMENT
// =====================================

router.post("/products", createProduct);

router.put("/products/:id", updateProduct);

router.delete("/products/:id", deleteProduct);

// =====================================
// EXPORT
// =====================================

module.exports = router;
