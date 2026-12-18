require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) =>
    res.json({ status: "ok", app: "public-website" })
);
app.use("/api/stories", require("./routes/storyRoutes"));

// Unknown API route
app.use("/api", (req, res) =>
    res.status(404).json({ success: false, message: "Route not found" })
);

// Last-resort error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => console.log(`Public website server on port ${PORT}`));
});
