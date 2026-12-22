
const Task = require("../models/Task");

// Format date using local calendar values
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Get daily study progress
const getDailyProgress = async (req, res) => {
  try {
    const { date } = req.query;

    // Use requested date or today's local date
    const selectedDate = date
      ? new Date(`${date}T00:00:00`)
      : new Date();

    if (
      Number.isNaN(selectedDate.getTime()) ||
      (date && formatLocalDate(selectedDate) !== date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date"
      });
    }

    // Start and end of selected day
    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch only logged-in user's tasks
    const tasks = await Task.find({
      user: req.user.id,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    // Check completed tasks
    const isCompleted = (task) =>
      task.status === "Completed" ||
      task.completed === true;

    const completedSessions = tasks.filter(
      isCompleted
    ).length;

    const pendingSessions =
      tasks.length - completedSessions;

    // Calculate total planned study minutes
    const totalStudyMinutes = tasks.reduce(
      (total, task) =>
        total + (Number(task.duration) || 0),
      0
    );

    // Calculate completed study minutes
    const completedStudyMinutes = tasks.reduce(
      (total, task) => {
        return isCompleted(task)
          ? total + (Number(task.duration) || 0)
          : total;
      },
      0
    );

    // Calculate completion percentage
    const completionPercentage = tasks.length
      ? Math.round(
          (completedSessions / tasks.length) * 100
        )
      : 0;

    res.status(200).json({
      success: true,
      date: formatLocalDate(startOfDay),
      totalSessions: tasks.length,
      completedSessions,
      pendingSessions,
      totalStudyMinutes,
      completedStudyMinutes,
      completionPercentage
    });

  } catch (error) {
    console.error("Daily progress error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch daily progress"
    });
  }
};

module.exports = {
  getDailyProgress
};
