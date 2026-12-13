
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import User from "../models/User.js";

const createPrivilegedUser = async () => {
  try {
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PASSWORD,
      USER_ROLE,
    } = process.env;

    const allowedRoles = ["Admin", "Project Manager"];

    if (!allowedRoles.includes(USER_ROLE)) {
      throw new Error(
        'USER_ROLE must be either "Admin" or "Project Manager".'
      );
    }

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Name, email and password are required.");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    await connectDB();

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        "An account with this email already exists. No changes were made."
      );
    }

    const user = await User.create({
      name: ADMIN_NAME.trim(),
      email,
      password: ADMIN_PASSWORD,
      role: USER_ROLE,
    });

    console.log("\nAccount created successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("\nAccount creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createPrivilegedUser();
