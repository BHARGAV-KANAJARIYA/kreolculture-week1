const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
    jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    bio: u.bio || "",
    isActive: u.isActive !== false,
});

// POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email and password are required" });
        }
        if (!EMAIL_RE.test(email)) {
            return res.status(400).json({ success: false, message: "Enter a valid email address" });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
        }
        if (await User.findOne({ email })) {
            return res.status(409).json({ success: false, message: "Email is already registered" });
        }

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hash, role: "user" });
        res.status(201).json({ success: true, token: signToken(user), user: publicUser(user) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }
        const user = await User.findOne({ email }).select("+password");
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        if (user.isActive === false) {
            return res.status(403).json({ success: false, message: "Your account has been deactivated" });
        }
        res.json({ success: true, token: signToken(user), user: publicUser(user) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET /api/auth/me
exports.me = (req, res) => {
    res.json({ success: true, user: publicUser(req.user) });
};
