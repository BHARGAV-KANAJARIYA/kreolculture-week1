require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in .env");
    process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok", app: "user-panel" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/user", require("./routes/userRoutes"));

app.use("/api", (req, res) =>
    res.status(404).json({ success: false, message: "Route not found" })
);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
});

const PORT = process.env.PORT || 5001;

connectDB().then(() => {
    app.listen(PORT, () => console.log(`User panel server on port ${PORT}`));
});
