
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getDailyProgress
} = require("../controllers/progressController");

// Require login
router.use(protect);

// Daily Progress API
router.get("/daily", getDailyProgress);

module.exports = router;
