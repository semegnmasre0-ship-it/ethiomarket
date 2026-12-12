
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required."],
            trim: true,
            minlength: 2,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Product description is required."],
            trim: true,
            maxlength: 2000
        },

        price: {
            type: Number,
            required: [true, "Product price is required."],
            min: [0, "Price cannot be negative."]
        },

        category: {
            type: String,
            required: [true, "Product category is required."],
            trim: true
        },

        image: {
            type: String,
            trim: true,
            default: ""
        },

        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Seller is required."]
        },

        stock: {
            type: Number,
            default: 0,
            min: [0, "Stock cannot be negative."]
        },

        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);
