const router = require("express").Router();
const { protect } = require("../middleware/auth");
const {
    updateProfile,
    getApprovedStories,
    getSavedStories,
    toggleSavedStory,
    getMyStories,
    submitStory,
    getCategories,
    getStoryComments,
    addComment,
    deleteOwnComment,
} = require("../controllers/userController");

router.use(protect);

router.patch("/profile", updateProfile);
router.get("/stories", getApprovedStories);
router.get("/saved", getSavedStories);
router.post("/saved/:storyId", toggleSavedStory);
router.get("/my-stories", getMyStories);
router.post("/stories", submitStory);
router.get("/categories", getCategories);
router.get("/stories/:storyId/comments", getStoryComments);
router.post("/stories/:storyId/comments", addComment);
router.delete("/comments/:commentId", deleteOwnComment);

module.exports = router;
