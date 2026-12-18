const router = require("express").Router();
const {
    getStats,
    getStories,
    createStory,
    updateStory,
    updateStoryStatus,
    deleteStory,
    getUsers,
    updateUser,
    deleteUser,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getComments,
    updateCommentStatus,
    deleteComment,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);

router.get("/stats", getStats);

router.get("/stories", getStories);
router.post("/stories", createStory);
router.patch("/stories/:id", updateStory);
router.patch("/stories/:id/status", updateStoryStatus);
router.delete("/stories/:id", deleteStory);

router.get("/users", getUsers);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

router.get("/comments", getComments);
router.patch("/comments/:id/status", updateCommentStatus);
router.delete("/comments/:id", deleteComment);

module.exports = router;
