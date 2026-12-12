
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// PLACE CUSTOMER ORDER
const createOrder = async (req, res) => {
    try {
        const {
            shippingAddress,
            phone,
            paymentMethod
        } = req.body;

        if (!shippingAddress || !phone) {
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

        const cart = await Cart.findOne({
            customer: req.user._id
        }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your shopping cart is empty."
            });
        }

        let totalPrice = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            if (!product || !product.isAvailable) {
                return res.status(400).json({
                    success: false,
                    message: "A product in your cart is unavailable."
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}.`
                });
            }

            totalPrice += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        const order = await Order.create({
            customer: req.user._id,
            items: orderItems,
            totalPrice,
            shippingAddress: shippingAddress.trim(),
            phone: phone.trim(),
            paymentMethod: method
        });

        // Reduce available stock after order creation
        for (const item of cart.items) {
            await Product.findByIdAndUpdate(
                item.product._id,
                {
                    $inc: { stock: -item.quantity }
                }
            );
        }

        // Empty customer's cart
        cart.items = [];
        await cart.save();

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET CUSTOMER ORDER HISTORY
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            customer: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE CUSTOMER ORDER
const getOrder = async (req, res) => {
    try {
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

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid order ID."
        });
    }
};


module.exports = {
    createOrder,
    getMyOrders,
    getOrder
};
