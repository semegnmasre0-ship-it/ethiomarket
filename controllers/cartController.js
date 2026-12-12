
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// =====================================
// 1. ADD PRODUCT TO CART
// =====================================

exports.addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const quantity = Number(req.body.quantity ?? 1);

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid product ID and quantity."
            });
        }

        const product = await Product.findById(productId);

        if (!product || product.isAvailable === false) {
            return res.status(404).json({
                success: false,
                message: "Product not found or unavailable."
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: "Not enough stock available."
            });
        }

        let cart = await Cart.findOne({
            customer: req.user._id
        });

        if (!cart) {
            cart = new Cart({
                customer: req.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Requested quantity exceeds available stock."
                });
            }

            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity
            });
        }

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.product", "name price image stock");

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully.",
            cart: updatedCart
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not add product to cart."
        });
    }
};


// =====================================
// 2. VIEW SHOPPING CART
// =====================================

exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            customer: req.user._id
        }).populate("items.product", "name price image stock isAvailable");

        if (!cart) {
            return res.status(200).json({
                success: true,
                cart: {
                    items: [],
                    totalPrice: 0,
                    totalItems: 0
                }
            });
        }

        let totalPrice = 0;
        let totalItems = 0;

        const items = cart.items
            .filter(item => item.product)
            .map(item => {
                const subtotal =
                    item.product.price * item.quantity;

                totalPrice += subtotal;
                totalItems += item.quantity;

                return {
                    _id: item._id,
                    product: item.product,
                    quantity: item.quantity,
                    subtotal
                };
            });

        return res.status(200).json({
            success: true,
            cart: {
                _id: cart._id,
                items,
                totalPrice,
                totalItems
            }
        });

    } catch (error) {
        console.error("Get cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve cart."
        });
    }
};


// =====================================
// 3. UPDATE PRODUCT QUANTITY
// =====================================

exports.updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const quantity = Number(req.body.quantity);

        if (
            !mongoose.Types.ObjectId.isValid(itemId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid cart item ID and quantity."
            });
        }

        const cart = await Cart.findOne({
            customer: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const item = cart.items.find(
            cartItem => cartItem._id.toString() === itemId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        const product = await Product.findById(item.product);

        if (
            !product ||
            product.isAvailable === false ||
            quantity > product.stock
        ) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is unavailable."
            });
        }

        item.quantity = quantity;

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.product", "name price image stock");

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully.",
            cart: updatedCart
        });

    } catch (error) {
        console.error("Update cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not update cart."
        });
    }
};


// =====================================
// 4. REMOVE PRODUCT FROM CART
// =====================================

exports.removeFromCart = async (req, res) => {
    try {
        const { itemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID."
            });
        }

        const cart = await Cart.findOne({
            customer: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const originalLength = cart.items.length;

        cart.items = cart.items.filter(
            item => item._id.toString() !== itemId
        );

        if (cart.items.length === originalLength) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.product", "name price image stock");

        return res.status(200).json({
            success: true,
            message: "Product removed from cart successfully.",
            cart: updatedCart
        });

    } catch (error) {
        console.error("Remove cart item error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not remove product."
        });
    }
};
