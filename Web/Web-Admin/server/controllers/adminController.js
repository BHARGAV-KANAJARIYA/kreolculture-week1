const mongoose = require("mongoose");
const User = require("../models/User");
const Story = require("../models/Story");
const Category = require("../models/Category");
const Comment = require("../models/Comment");

const slugify = (text) =>
    String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "item";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/admin/stats
exports.getStats = async (req, res) => {
    try {
        const [users, admins, stories, pendingStories, categories, comments] = await Promise.all([
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "admin" }),
            Story.countDocuments({ $or: [{ status: "approved" }, { status: { $exists: false } }] }),
            Story.countDocuments({ status: "pending" }),
            Category.countDocuments(),
            Comment.countDocuments(),
        ]);
        res.json({
            success: true,
            data: { users, admins, stories, pendingStories, categories, comments },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// ---------------- Stories ----------------
exports.getStories = async (req, res) => {
    try {
        const filter = {};
        if (req.query.status && ["pending", "approved", "rejected"].includes(req.query.status)) {
            filter.status = req.query.status;
        }
        const stories = await Story.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, data: stories });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.createStory = async (req, res) => {
    try {
        const title = String(req.body.title || "").trim();
        const summary = String(req.body.summary || "").trim();
        const content = String(req.body.content || "").trim();
        const category = String(req.body.category || "").trim() || "Community";
        const author = String(req.body.author || "").trim() || req.user.name;
        const coverImage = String(req.body.coverImage || "").trim();
        const status = ["pending", "approved", "rejected"].includes(req.body.status)
            ? req.body.status
            : "approved";

        if (!title || !summary || !content) {
            return res.status(400).json({ success: false, message: "Title, summary, and content are required" });
        }

        const baseSlug = slugify(title);
        const existing = await Story.findOne({ slug: baseSlug });
        const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

        const story = await Story.create({
            title,
            slug,
            summary,
            content,
            category,
            author,
            authorId: req.user._id,
            coverImage: coverImage || `https://picsum.photos/seed/${slug}/800/450`,
            status,
            publishedAt: new Date(),
        });

        res.status(201).json({ success: true, data: story });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateStory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        const updates = {};
        for (const key of ["title", "summary", "content", "category", "author", "coverImage"]) {
            if (req.body[key] !== undefined) updates[key] = String(req.body[key]).trim();
        }
        if (req.body.status && ["pending", "approved", "rejected"].includes(req.body.status)) {
            updates.status = req.body.status;
        }
        const story = await Story.findByIdAndUpdate(id, updates, { new: true });
        if (!story) {
            return res.status(404).json({ success: false, message: "Story not found" });
        }
        res.json({ success: true, data: story });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateStoryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        if (!["pending", "approved", "rejected"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }
        const story = await Story.findByIdAndUpdate(
            id,
            { status, ...(status === "approved" ? { publishedAt: new Date() } : {}) },
            { new: true }
        );
        if (!story) {
            return res.status(404).json({ success: false, message: "Story not found" });
        }
        res.json({ success: true, data: story });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteStory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        const story = await Story.findByIdAndDelete(id);
        if (!story) {
            return res.status(404).json({ success: false, message: "Story not found" });
        }
        await Comment.deleteMany({ story: id });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// ---------------- Users ----------------
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json({ success: true, data: users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid user id" });
        }
        if (String(id) === String(req.user._id)) {
            return res.status(400).json({ success: false, message: "You cannot modify your own admin account here" });
        }
        const updates = {};
        if (req.body.role && ["user", "admin"].includes(req.body.role)) {
            updates.role = req.body.role;
        }
        if (typeof req.body.isActive === "boolean") {
            updates.isActive = req.body.isActive;
        }
        const user = await User.findByIdAndUpdate(id, updates, { new: true }).select("-password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true, data: user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid user id" });
        }
        if (String(id) === String(req.user._id)) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account" });
        }
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// ---------------- Categories ----------------
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json({ success: true, data: categories });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const description = String(req.body.description || "").trim();
        if (!name) {
            return res.status(400).json({ success: false, message: "Category name is required" });
        }
        const slug = slugify(name);
        if (await Category.findOne({ $or: [{ name }, { slug }] })) {
            return res.status(409).json({ success: false, message: "Category already exists" });
        }
        const category = await Category.create({ name, slug, description });
        res.status(201).json({ success: true, data: category });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid category id" });
        }
        const name = String(req.body.name || "").trim();
        const description = String(req.body.description || "").trim();
        if (!name) {
            return res.status(400).json({ success: false, message: "Category name is required" });
        }
        const category = await Category.findByIdAndUpdate(
            id,
            { name, slug: slugify(name), description },
            { new: true }
        );
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        res.json({ success: true, data: category });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid category id" });
        }
        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// ---------------- Comments ----------------
exports.getComments = async (req, res) => {
    try {
        const comments = await Comment.find()
            .populate("story", "title")
            .sort({ createdAt: -1 });
        res.json({ success: true, data: comments });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateCommentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid comment id" });
        }
        if (!["pending", "approved", "rejected"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }
        const comment = await Comment.findByIdAndUpdate(id, { status }, { new: true }).populate("story", "title");
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }
        res.json({ success: true, data: comment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ success: false, message: "Invalid comment id" });
        }
        const comment = await Comment.findByIdAndDelete(id);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
