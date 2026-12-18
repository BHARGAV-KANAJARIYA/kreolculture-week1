const mongoose = require("mongoose");
const User = require("../models/User");
const Story = require("../models/Story");
const Category = require("../models/Category");
const Comment = require("../models/Comment");

const APPROVED_FILTER = { $or: [{ status: "approved" }, { status: { $exists: false } }] };

const slugify = (text) =>
    String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "story";

const publicUser = (u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    bio: u.bio || "",
    isActive: u.isActive !== false,
});

// PATCH /api/user/profile
exports.updateProfile = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const bio = String(req.body.bio || "").trim();
        if (!name) {
            return res.status(400).json({ success: false, message: "Name is required" });
        }
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, bio },
            { new: true }
        );
        res.json({ success: true, user: publicUser(user) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/user/stories
exports.getApprovedStories = async (req, res) => {
    try {
        const stories = await Story.find(APPROVED_FILTER).sort({ publishedAt: -1 });
        const savedSet = new Set((req.user.savedStories || []).map((id) => String(id)));
        const data = stories.map((s) => ({
            ...s.toObject(),
            isSaved: savedSet.has(String(s._id)),
        }));
        res.json({ success: true, data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/user/saved
exports.getSavedStories = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: "savedStories",
            match: APPROVED_FILTER,
            options: { sort: { publishedAt: -1 } },
        });
        res.json({ success: true, data: user?.savedStories || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// POST /api/user/saved/:storyId
exports.toggleSavedStory = async (req, res) => {
    try {
        const { storyId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        const story = await Story.findOne({ _id: storyId, ...APPROVED_FILTER });
        if (!story) {
            return res.status(404).json({ success: false, message: "Story not found" });
        }
        const alreadySaved = (req.user.savedStories || []).some(
            (id) => String(id) === String(storyId)
        );
        if (alreadySaved) {
            await User.findByIdAndUpdate(req.user._id, { $pull: { savedStories: storyId } });
        } else {
            await User.findByIdAndUpdate(req.user._id, { $addToSet: { savedStories: storyId } });
        }
        res.json({ success: true, saved: !alreadySaved });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/user/my-stories
exports.getMyStories = async (req, res) => {
    try {
        const stories = await Story.find({ authorId: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, data: stories });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// POST /api/user/stories
exports.submitStory = async (req, res) => {
    try {
        const title = String(req.body.title || "").trim();
        const summary = String(req.body.summary || "").trim();
        const content = String(req.body.content || "").trim();
        const category = String(req.body.category || "").trim() || "Community";
        const coverImage = String(req.body.coverImage || "").trim();

        if (!title || !summary || !content) {
            return res.status(400).json({
                success: false,
                message: "Title, summary, and content are required",
            });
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
            coverImage: coverImage || `https://picsum.photos/seed/${slug}/800/450`,
            author: req.user.name,
            authorId: req.user._id,
            status: "pending",
        });

        res.status(201).json({ success: true, data: story });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/user/categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json({ success: true, data: categories });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/user/stories/:storyId/comments
exports.getStoryComments = async (req, res) => {
    try {
        const { storyId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        const comments = await Comment.find({
            story: storyId,
            $or: [{ status: "approved" }, { status: { $exists: false } }],
        }).sort({ createdAt: -1 });
        res.json({ success: true, data: comments });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// POST /api/user/stories/:storyId/comments
exports.addComment = async (req, res) => {
    try {
        const { storyId } = req.params;
        const text = String(req.body.text || "").trim();
        if (!mongoose.Types.ObjectId.isValid(storyId)) {
            return res.status(400).json({ success: false, message: "Invalid story id" });
        }
        if (!text) {
            return res.status(400).json({ success: false, message: "Comment text is required" });
        }
        const story = await Story.findOne({ _id: storyId, ...APPROVED_FILTER });
        if (!story) {
            return res.status(404).json({ success: false, message: "Story not found" });
        }
        const comment = await Comment.create({
            story: story._id,
            user: req.user._id,
            authorName: req.user.name,
            text,
            status: "approved",
        });
        res.status(201).json({ success: true, data: comment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// DELETE /api/user/comments/:commentId
exports.deleteOwnComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return res.status(400).json({ success: false, message: "Invalid comment id" });
        }
        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }
        if (String(comment.user) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: "You can only delete your own comments" });
        }
        await comment.deleteOne();
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
