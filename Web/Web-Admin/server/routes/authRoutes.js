const router = require("express").Router();
const { login, me } = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/auth");

router.post("/login", login);
router.get("/me", protect, adminOnly, me);

module.exports = router;
