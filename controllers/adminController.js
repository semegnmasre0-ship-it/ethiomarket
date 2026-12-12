
const mongoose = require("mongoose");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// =====================================
// 1. ADMIN DASHBOARD STATISTICS
// =====================================

const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCustomers,
            totalSellers,
            totalProducts,
            totalOrders,
            pendingOrders,
            deliveredOrders
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "customer" }),
            User.countDocuments({ role: "seller" }),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.countDocuments({ orderStatus: "pending" }),
            Order.countDocuments({ orderStatus: "delivered" })
        ]);

        const revenueResult = await Order.aggregate([
            { $match: { paymentStatus: "paid" } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalPrice" }
                }
            }
        ]);

        const statistics = {
            totalUsers,
            totalCustomers,
            totalSellers,
            totalProducts,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            totalRevenue: revenueResult[0]?.totalRevenue || 0
        };

        return res.status(200).json({
            success: true,
            statistics,
            stats: statistics
        });

    } catch (error) {
        console.error("Admin statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not load dashboard statistics."
        });
    }
};

// =====================================
// 2. GET ALL USERS
// =====================================

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get all users error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve users."
        });
    }
};

// =====================================
// 3. GET ALL ORDERS
// =====================================

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("customer", "fullName email phone")
            .populate("items.product", "name image")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve orders."
        });
    }
};

// =====================================
// 4. UPDATE ORDER STATUS
// =====================================

const updateOrderStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        const { orderStatus } = req.body;

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not update order status."
        });
    }
};

// =====================================
// 5. CREATE PRODUCT
// =====================================

const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image,
            stock
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof category !== "string" ||
            !category.trim() ||
            price === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, description, price and category are required."
            });
        }

        const productPrice = Number(price);
        const productStock = stock === undefined ? 0 : Number(stock);

        if (
            !Number.isFinite(productPrice) ||
            productPrice < 0 ||
            !Number.isInteger(productStock) ||
            productStock < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid price and stock."
            });
        }

        if (image !== undefined && typeof image !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product image."
            });
        }

        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            price: productPrice,
            category: category.trim(),
            image: image || "",
            stock: productStock,
            seller: req.user._id,
            isAvailable: productStock > 0
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully!",
            product
        });

    } catch (error) {
        console.error("Create product error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not create product. Check the product details."
        });
    }
};

// =====================================
// 6. UPDATE PRODUCT
// =====================================

const updateProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "stock"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid product details provided."
            });
        }

        if (updates.name !== undefined) {
            if (
                typeof updates.name !== "string" ||
                !updates.name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product name is required."
                });
            }

            updates.name = updates.name.trim();
        }

        if (updates.description !== undefined) {
            if (
                typeof updates.description !== "string" ||
                !updates.description.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product description is required."
                });
            }

            updates.description = updates.description.trim();
        }

        if (updates.category !== undefined) {
            if (
                typeof updates.category !== "string" ||
                !updates.category.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product category is required."
                });
            }

            updates.category = updates.category.trim();
        }

        if (updates.image !== undefined &&
            typeof updates.image !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product image."
            });
        }

        if (updates.price !== undefined) {
            updates.price = Number(updates.price);

            if (
                !Number.isFinite(updates.price) ||
                updates.price < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product price."
                });
            }
        }

        if (updates.stock !== undefined) {
            updates.stock = Number(updates.stock);

            if (
                !Number.isInteger(updates.stock) ||
                updates.stock < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product stock."
                });
            }

            updates.isAvailable = updates.stock > 0;
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully!",
            product
        });

    } catch (error) {
        console.error("Update product error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not update product."
        });
    }
};

// =====================================
// 7. DELETE PRODUCT
// =====================================

const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully!"
        });

    } catch (error) {
        console.error("Delete product error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not delete product."
        });
    }
};

// =====================================
// EXPORT ADMIN FUNCTIONS
// =====================================

module.exports = {
    getDashboardStats,
    getAllUsers,
    getAllOrders,
    updateOrderStatus,
    createProduct,
    updateProduct,
    deleteProduct
};
