
const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");

// Protect all task routes
router.use(protect);

// Add a new study task
router.post("/", async (req, res) => {
  try {
    const task = new Task({
      ...req.body,
      user: req.user.id
    });

    await task.save();

    res.status(201).json(task);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// Get logged-in user's study tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.user.id
    });

    res.json(tasks);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Update user's own study task
router.put("/:id", async (req, res) => {
  try {
    const updates = { ...req.body };

    // Prevent changing task ownership
    delete updates.user;

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json(task);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// Delete user's own study task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json({
      message: "Task deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
