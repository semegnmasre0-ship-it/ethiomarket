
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

// Create Express application
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files using the correct absolute path
app.use(express.static(path.join(__dirname, "public")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// API test route
app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EthioMarket API is working!"
    });
});

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Not found: ${req.method} ${req.originalUrl}`
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = 5001;

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("ETHIOMARKET SERVER STARTED");
            console.log("--------------------------------");
            console.log(`Website: http://localhost:${PORT}`);
            console.log(`API Test: http://localhost:${PORT}/api/test`);
            console.log(`Products: http://localhost:${PORT}/api/products`);
            console.log(`Admin: http://localhost:${PORT}/admin.html`);
            console.log("--------------------------------");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
