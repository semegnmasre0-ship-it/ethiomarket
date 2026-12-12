
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token || !process.env.JWT_SECRET) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};

// =====================================
// CUSTOMER ONLY
// =====================================

const customerOnly = (req, res, next) => {
    if (req.user && req.user.role === "customer") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Customer account required."
    });
};

// =====================================
// SELLER ONLY
// =====================================

const sellerOnly = (req, res, next) => {
    if (req.user && req.user.role === "seller") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Seller account required."
    });
};

// =====================================
// ADMIN ONLY
// =====================================

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Admin account required."
    });
};

// =====================================
// SELLER OR ADMIN
// =====================================

const sellerOrAdmin = (req, res, next) => {
    if (
        req.user &&
        ["seller", "admin"].includes(req.user.role)
    ) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Seller or admin access required."
    });
};

// =====================================
// EXPORT
// =====================================

module.exports = {
    protect,
    customerOnly,
    sellerOnly,
    adminOnly,
    sellerOrAdmin
};
