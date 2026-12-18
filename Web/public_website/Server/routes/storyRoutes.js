const router = require("express").Router();
const { getStories, getStoryBySlug } = require("../controller/storyController");

router.get("/", getStories);
router.get("/:slug", getStoryBySlug);

module.exports = router;