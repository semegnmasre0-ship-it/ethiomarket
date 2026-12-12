
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ADD PRODUCT TO CART
exports.addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid product ID and quantity"
            });
        }

        const product = await Product.findById(productId);

        if (!product || !product.isAvailable) {
            return res.status(404).json({
                success: false,
                message: "Product not found or unavailable"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: "Not enough stock available"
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
            if (existingItem.quantity + quantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Requested quantity exceeds available stock"
                });
            }

            existingItem.quantity += quantity;
        } else {
            cart.items.push({
                product: productId,
                quantity
            });
        }

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not add product to cart"
        });
    }
};


// VIEW SHOPPING CART
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            customer: req.user._id
        }).populate("items.product", "name price image stock");

        if (!cart) {
            return res.json({
                success: true,
                cart: {
                    items: [],
                    totalPrice: 0
                }
            });
        }

        let totalPrice = 0;

        const items = cart.items
            .filter(item => item.product)
            .map(item => {
                const subtotal =
                    item.product.price * item.quantity;

                totalPrice += subtotal;

                return {
                    _id: item._id,
                    product: item.product,
                    quantity: item.quantity,
                    subtotal
                };
            });

        res.json({
            success: true,
            cart: {
                _id: cart._id,
                items,
                totalPrice
            }
        });

    } catch (error) {
        console.error("Get cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve cart"
        });
    }
};


// UPDATE PRODUCT QUANTITY
exports.updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive whole number"
            });
        }

        const cart = await Cart.findOne({
            customer: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item._id.toString() === req.params.itemId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        const product = await Product.findById(item.product);

        if (!product || quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is unavailable"
            });
        }

        item.quantity = quantity;

        await cart.save();

        res.json({
            success: true,
            message: "Cart quantity updated",
            cart
        });

    } catch (error) {
        console.error("Update cart error:", error);

        res.status(500).json({
            success: false,
            message: "Could not update cart"
        });
    }
};


// REMOVE PRODUCT FROM CART
exports.removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            customer: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item._id.toString() !== req.params.itemId
        );

        await cart.save();

        res.json({
            success: true,
            message: "Product removed from cart",
            cart
        });

    } catch (error) {
        console.error("Remove cart item error:", error);

        res.status(500).json({
            success: false,
            message: "Could not remove product"
        });
    }
};
