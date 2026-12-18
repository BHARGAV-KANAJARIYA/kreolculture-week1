const Story = require("../model/Story");

const PUBLIC_FILTER = { $or: [{ status: "approved" }, { status: { $exists: false } }] };

// GET /api/stories  - list for the feed (no full content, keeps it light)
exports.getStories = async (req, res) => {
    try {
        const stories = await Story.find(PUBLIC_FILTER)
            .select("-content")
            .sort({ publishedAt: -1 });
        res.json({ success: true, count: stories.length, data: stories });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/stories/:slug  - one full story
exports.getStoryBySlug = async (req, res) => {
    try {
        const slug = String(req.params.slug || "").toLowerCase();
        const story = await Story.findOne({ slug, ...PUBLIC_FILTER });
        if (!story) {
            return res
                .status(404)
                .json({ success: false, message: "Story not found" });
        }
        res.json({ success: true, data: story });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
