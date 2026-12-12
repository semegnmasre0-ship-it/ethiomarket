
require("dotenv").config();

const express = require("express");
const path = require("path");

const connectDB = require("./config/database");

// Import routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Initialize Express
const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// =====================================
// HOME PAGE
// =====================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// =====================================
// API HEALTH CHECK
// =====================================

app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EthioMarket API is working!",
        environment: process.env.NODE_ENV || "development"
    });
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// =====================================
// 404 HANDLER
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
    console.error("Server error:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(error.status || 500).json({
        success: false,
        message: error.status === 400
            ? "Invalid request data."
            : "Internal server error."
    });
});

// =====================================
// START SERVER
// =====================================

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5001;

        app.listen(PORT, "0.0.0.0", () => {
            console.log("================================");
            console.log("ETHIOMARKET SERVER STARTED");
            console.log("================================");
            console.log(`Port: ${PORT}`);
            console.log("Database: Connected");
            console.log("API Test: /api/test");
            console.log("Products: /api/products");
            console.log("Authentication: /api/auth");
            console.log("Admin: /api/admin");
            console.log("================================");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
