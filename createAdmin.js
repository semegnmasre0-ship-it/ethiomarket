
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/database");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error(
                "Please provide ADMIN_EMAIL and ADMIN_PASSWORD."
            );
        }

        if (password.length < 12) {
            throw new Error(
                "Admin password must contain at least 12 characters."
            );
        }

        await connectDB();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log(
                "This email already exists. No account was changed."
            );
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = await User.create({
            fullName: "EthioMarket Administrator",
            email,
            password: hashedPassword,
            role: "admin",
            isActive: true
        });

        console.log("Administrator account created successfully!");
        console.log("Admin email:", admin.email);
        console.log("Role:", admin.role);

    } catch (error) {
        console.error("Admin creation failed:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
