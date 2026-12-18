const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        summary: { type: String, trim: true },
        content: String,
        coverImage: String,
        author: { type: String, trim: true },
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        category: { type: String, trim: true },
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
        publishedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Story", storySchema);
