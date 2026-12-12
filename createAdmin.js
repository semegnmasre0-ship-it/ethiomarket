const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/database");
const User = require("./models/User");

// =====================================
// CREATE OR UPDATE ADMIN ACCOUNT
// =====================================

const createAdmin = async () => {
    try {
        // Get admin credentials from .env
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        // Validate credentials
        if (!email || !password) {
            throw new Error(
                "Please configure ADMIN_EMAIL and ADMIN_PASSWORD in .env"
            );
        }

        if (password.length < 12) {
            throw new Error(
                "Admin password must contain at least 12 characters."
            );
        }

        // Connect to database
        await connectDB();

        console.log("MongoDB connected successfully.");

        // Find existing user
        let admin = await User.findOne({ email });

        // Securely hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        if (admin) {
            // Update existing account
            admin.fullName = "EthioMarket Administrator";
            admin.password = hashedPassword;
            admin.role = "admin";
            admin.isActive = true;

            await admin.save();

            console.log("Existing account updated successfully!");
        } else {
            // Create new admin account
            admin = await User.create({
                fullName: "EthioMarket Administrator",
                email: email,
                password: hashedPassword,
                role: "admin",
                isActive: true
            });

            console.log("New administrator created successfully!");
        }

        // Display account information
        console.log("--------------------------------");
        console.log("ETHIOMARKET ADMIN ACCOUNT");
        console.log("--------------------------------");
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);
        console.log("Active:", admin.isActive);
        console.log("--------------------------------");
        console.log("ADMIN SETUP COMPLETED!");

    } catch (error) {
        console.error("ADMIN SETUP FAILED:", error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

// Run function
createAdmin();