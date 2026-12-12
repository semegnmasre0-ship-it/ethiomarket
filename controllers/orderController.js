
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// =====================================
// 1. PLACE CUSTOMER ORDER
// =====================================

const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const {
            shippingAddress,
            phone,
            paymentMethod
        } = req.body;

        if (
            typeof shippingAddress !== "string" ||
            !shippingAddress.trim() ||
            typeof phone !== "string" ||
            !phone.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Delivery address and phone are required."
            });
        }

        const allowedMethods = [
            "cash_on_delivery",
            "telebirr",
            "bank_transfer"
        ];

        const method = paymentMethod || "cash_on_delivery";

        if (!allowedMethods.includes(method)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method."
            });
        }

        let createdOrder;

        await session.withTransaction(async () => {

            // Find customer's cart
            const cart = await Cart.findOne({
                customer: req.user._id
            })
                .populate("items.product")
                .session(session);

            if (!cart || cart.items.length === 0) {
                throw new Error("Your shopping cart is empty.");
            }

            let totalPrice = 0;
            const orderItems = [];

            // Validate products and calculate prices on the server
            for (const item of cart.items) {
                const product = item.product;

                if (!product || product.isAvailable === false) {
                    throw new Error(
                        "A product in your cart is unavailable."
                    );
                }

                if (
                    !Number.isInteger(item.quantity) ||
                    item.quantity < 1
                ) {
                    throw new Error("Invalid product quantity.");
                }

                // Atomically reserve available stock
                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        stock: { $gte: item.quantity },
                        isAvailable: true
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedProduct) {
                    throw new Error(
                        `Insufficient stock for ${product.name}.`
                    );
                }

                // Calculate using database product price
                totalPrice += product.price * item.quantity;

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: item.quantity
                });

                // Update availability if stock reaches zero
                if (updatedProduct.stock === 0) {
                    await Product.updateOne(
                        { _id: product._id },
                        { $set: { isAvailable: false } },
                        { session }
                    );
                }
            }

            // Create order
            const orders = await Order.create(
                [{
                    customer: req.user._id,
                    items: orderItems,
                    totalPrice,
                    shippingAddress: shippingAddress.trim(),
                    phone: phone.trim(),
                    paymentMethod: method,
                    paymentStatus: "pending",
                    orderStatus: "pending"
                }],
                { session }
            );

            createdOrder = orders[0];

            // Clear shopping cart
            cart.items = [];
            await cart.save({ session });
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order: createdOrder
        });

    } catch (error) {
        console.error("Create order error:", error);

        const clientErrors = [
            "Your shopping cart is empty.",
            "A product in your cart is unavailable.",
            "Invalid product quantity."
        ];

        const isClientError =
            clientErrors.includes(error.message) ||
            error.message.startsWith("Insufficient stock for");

        return res.status(isClientError ? 400 : 500).json({
            success: false,
            message: isClientError
                ? error.message
                : "Could not place your order. Please try again."
        });

    } finally {
        await session.endSession();
    }
};


// =====================================
// 2. GET CUSTOMER ORDER HISTORY
// =====================================

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            customer: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get customer orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve your orders."
        });
    }
};


// =====================================
// 3. GET SINGLE CUSTOMER ORDER
// =====================================

const getOrder = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            customer: req.user._id
        }).populate("items.product", "name image");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get single order error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve order."
        });
    }
};


// =====================================
// EXPORT FUNCTIONS
// =====================================

module.exports = {
    createOrder,
    getMyOrders,
    getOrder
};
