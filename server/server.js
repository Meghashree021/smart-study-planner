
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const progressRoutes = require("./routes/progressRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Authentication routes
app.use("/api/auth", authRoutes);

// Task routes
app.use("/api/tasks", taskRoutes);

// Daily Progress routes
app.use("/api/progress", progressRoutes);

// Test API
app.get("/api/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Frontend connected to Backend successfully!"
  });
});

// Home route
app.get("/", (req, res) => {
  res.send("Smart Study Planner API is running!");
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
