
const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Customer is required."],
            unique: true,
            index: true
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: [true, "Product is required."]
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: [1, "Quantity must be at least 1."],
                    default: 1,
                    validate: {
                        validator: Number.isInteger,
                        message: "Quantity must be a whole number."
                    }
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

// Prevent duplicate products in the same cart
cartSchema.path("items").validate(function (items) {
    if (!Array.isArray(items)) return false;

    const productIds = items.map(item =>
        item.product ? item.product.toString() : ""
    );

    return productIds.length === new Set(productIds).size;
}, "A product can only appear once in the cart.");

module.exports = mongoose.model("Cart", cartSchema);
