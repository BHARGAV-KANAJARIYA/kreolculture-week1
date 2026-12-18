const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        bio: { type: String, trim: true, default: "" },
        isActive: { type: Boolean, default: true },
        savedStories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Story" }],
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
