// Usage: npm run seed:admin
// Creates (or promotes) the first admin account using ADMIN_EMAIL / ADMIN_PASSWORD from .env
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

(async () => {
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";
    if (!email || password.length < 6) {
        console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 6 chars) in .env first");
        process.exit(1);
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const hash = await bcrypt.hash(password, 10);
        await User.updateOne(
            { email },
            { $set: { name: "Admin", password: hash, role: "admin" } },
            { upsert: true }
        );
        console.log(`Admin ready: ${email}`);
    } catch (err) {
        console.error("Seed failed:", err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
