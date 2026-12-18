const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
    {
        story: { type: mongoose.Schema.Types.ObjectId, ref: "Story", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        authorName: { type: String, required: true, trim: true },
        text: { type: String, required: true, trim: true },
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Comment", commentSchema);
