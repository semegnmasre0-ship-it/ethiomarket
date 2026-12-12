
const Product = require("../models/Product");

// ADD PRODUCT (Seller)
exports.createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image,
            stock
        } = req.body;

        if (!name || !description || price === undefined || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product details"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid product price"
            });
        }

        const product = await Product.create({
            name,
            description,
            price: Number(price),
            category,
            image: image || "",
            stock: stock === undefined ? 0 : Number(stock),
            seller: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not add product"
        });
    }
};


// GET ALL AVAILABLE PRODUCTS (Customers)
exports.getProducts = async (req, res) => {
    try {
        const products = await Product.find({
            isAvailable: true
        })
        .populate("seller", "fullName")
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not retrieve products"
        });
    }
};


// GET ONE PRODUCT
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate("seller", "fullName");

        if (!product || !product.isAvailable) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid product ID"
        });
    }
};


// UPDATE OWN PRODUCT (Seller)
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            seller: req.user._id
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or you do not own it"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "stock",
            "isAvailable"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        await product.save();

        res.json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Could not update product"
        });
    }
};


// DELETE OWN PRODUCT (Seller)
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            seller: req.user._id
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or you do not own it"
            });
        }

        res.json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Could not delete product"
        });
    }
};
