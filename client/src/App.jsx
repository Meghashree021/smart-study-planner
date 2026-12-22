
import { useEffect, useState } from "react";
import API from "./api/axios";
import Auth from "./Auth";
import "./App.css";

function App() {
  // AUTHENTICATION
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
  });

  const handleAuthenticated = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setTasks([]);
    setDailyProgress(null);
    setProgressError("");
    resetForm();
  };

  const [tasks, setTasks] = useState([]);

  // Daily Progress Dashboard
  const getTodayDate = () => {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
  };

  const [selectedProgressDate, setSelectedProgressDate] = useState(getTodayDate());
  const [dailyProgress, setDailyProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState("");

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [durationHours, setDurationHours] = useState("1");
  const [durationMinutes, setDurationMinutes] = useState("0");
  const [priority, setPriority] = useState("Medium");

  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterSubject, setFilterSubject] = useState("All");

  // Format a date using local calendar values.
  const formatLocalDate = (value) => {
    if (!value) return "";

    const parsed = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(parsed.getTime())) return "";

    return [
      parsed.getFullYear(),
      String(parsed.getMonth() + 1).padStart(2, "0"),
      String(parsed.getDate()).padStart(2, "0")
    ].join("-");
  };

  // Convert 24-hour time into 12-hour AM/PM format.
  const formatTime = (time) => {
    if (!time) return "Not set";

    const [hours, minutes] = time.split(":").map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) return "Not set";

    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
  };

  // Convert total minutes into hours and minutes.
  const formatDuration = (totalMinutes) => {
    const safeMinutes = Number(totalMinutes) || 0;
    const hours = Math.floor(safeMinutes / 60);
    const minutes = safeMinutes % 60;

    if (hours === 0) return `${minutes} minutes`;

    if (minutes === 0) {
      return `${hours} ${hours === 1 ? "hour" : "hours"}`;
    }

    return `${hours} ${hours === 1 ? "hour" : "hours"} ${minutes} minutes`;
  };

  // Get reminder status.
  const getReminderStatus = (task) => {
    const currentStatus =
      task.status || (task.completed ? "Completed" : "Pending");

    if (currentStatus === "Completed") return "Completed";

    if (!task.date || !task.reminderTime) return "Upcoming";

    const now = new Date();
    const today = formatLocalDate(now);

    const studyDate = typeof task.date === "string"
      ? task.date.slice(0, 10)
      : formatLocalDate(new Date(task.date));

    if (!/^\d{4}-\d{2}-\d{2}$/.test(studyDate)) {
      return "Upcoming";
    }

    if (studyDate < today) return "Overdue";
    if (studyDate > today) return "Upcoming";

    const [hours, minutes] = task.reminderTime.split(":").map(Number);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return "Upcoming";
    }

    const reminderDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes
    );

    return now >= reminderDate ? "Due Now" : "Upcoming";
  };

  // Fetch tasks.
  const fetchTasks = async () => {
    try {
      const response = await API.get("/api/tasks");
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  // Fetch daily progress for the selected date.
  const fetchDailyProgress = async () => {
    try {
      setProgressLoading(true);
      setProgressError("");

      const response = await API.get("/api/progress/daily", {
        params: { date: selectedProgressDate }
      });

      setDailyProgress(response.data);
    } catch (error) {
      console.error("Error fetching daily progress:", error);

      setProgressError(
        error.response?.data?.message ||
        "Unable to load daily progress."
      );

      setDailyProgress(null);
    } finally {
      setProgressLoading(false);
    }
  };

  // Fetch tasks after successful authentication.
  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  // Refresh progress whenever date or task list changes.
  useEffect(() => {
    if (user) {
      fetchDailyProgress();
    }
  }, [selectedProgressDate, tasks, user]);

  // Reset form.
  const resetForm = () => {
    setEditId(null);
    setSubject("");
    setTopic("");
    setDate("");
    setReminderTime("");
    setDurationHours("1");
    setDurationMinutes("0");
    setPriority("Medium");
  };

  // Add or update task.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const totalDuration =
      Number(durationHours) * 60 + Number(durationMinutes);

    if (totalDuration < 1) {
      alert("Study duration must be at least 1 minute!");
      return;
    }

    const taskData = {
      subject,
      topic,
      date,
      reminderTime,
      duration: totalDuration,
      priority
    };

    try {
      if (editId) {
        await API.put(`/api/tasks/${editId}`, taskData);
        alert("Task updated successfully!");
      } else {
        await API.post("/api/tasks", taskData);
        alert("Task added successfully!");
      }

      resetForm();
      await fetchTasks();
    } catch (error) {
      console.error("Error saving task:", error);
      alert(error.response?.data?.message || "Unable to save task!");
    }
  };

  // Edit task.
  const editTask = (task) => {
    setEditId(task._id);
    setSubject(task.subject || "");
    setTopic(task.topic || "");
    setDate(task.date ? formatLocalDate(task.date) : "");
    setReminderTime(task.reminderTime || "");

    const totalMinutes = Number(task.duration) || 0;

    setDurationHours(String(Math.floor(totalMinutes / 60)));
    setDurationMinutes(String(totalMinutes % 60));
    setPriority(task.priority || "Medium");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete task.
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await API.delete(`/api/tasks/${id}`);
      await fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Unable to delete task!");
    }
  };

  // Toggle task status.
  const toggleTaskStatus = async (task) => {
    const currentStatus =
      task.status || (task.completed ? "Completed" : "Pending");

    const newStatus =
      currentStatus === "Completed" ? "Pending" : "Completed";

    try {
      await API.put(`/api/tasks/${task._id}`, {
        status: newStatus,
        completed: newStatus === "Completed"
      });

      await fetchTasks();
    } catch (error) {
      console.error("Error updating task status:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update task status!"
      );
    }
  };

  // Unique subjects.
  const subjects = [
    ...new Set(tasks.map((task) => task.subject).filter(Boolean))
  ];

  // Search and filters.
  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (task.subject || "").toLowerCase().includes(searchText) ||
      (task.topic || "").toLowerCase().includes(searchText);

    const matchesPriority =
      filterPriority === "All" || task.priority === filterPriority;

    const matchesSubject =
      filterSubject === "All" || task.subject === filterSubject;

    return matchesSearch && matchesPriority && matchesSubject;
  });

  const clearFilters = () => {
    setSearch("");
    setFilterPriority("All");
    setFilterSubject("All");
  };

  // Overall task statistics.
  const totalTasks = tasks.length;

  const highCount = tasks.filter(
    (task) => task.priority === "High"
  ).length;

  const mediumCount = tasks.filter(
    (task) => task.priority === "Medium"
  ).length;

  const lowCount = tasks.filter(
    (task) => task.priority === "Low"
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === "Completed" || task.completed === true
  ).length;

  const pendingCount = totalTasks - completedCount;

  const dueNowCount = tasks.filter(
    (task) => getReminderStatus(task) === "Due Now"
  ).length;

  const overdueCount = tasks.filter(
    (task) => getReminderStatus(task) === "Overdue"
  ).length;

  // Donut chart percentages.
  const highPercent = totalTasks
    ? (highCount / totalTasks) * 100
    : 0;

  const mediumPercent = totalTasks
    ? (mediumCount / totalTasks) * 100
    : 0;

  // Subject chart data.
  const subjectStats = subjects.map((item) => ({
    name: item,
    count: tasks.filter((task) => task.subject === item).length
  }));

  const maxSubjectCount = Math.max(
    ...subjectStats.map((item) => item.count),
    1
  );

  // Show authentication page when no user is logged in.
  if (!user) {
    return <Auth onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="app-container">

      {/* HEADER */}
      <header className="header">
        <div className="logo">
          <div className="logo-icon">S</div>

          <div>
            <h1>Smart Study Planner</h1>
            <p>Your personal learning companion</p>
          </div>
        </div>

        <div className="header-actions">
          <div className="header-tag">✦ Stay Focused</div>

          <button
            className="logout-btn"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">

        {/* WELCOME BANNER */}
        <section className="welcome-section">
          <div>
            <p className="welcome-label">YOUR LEARNING JOURNEY</p>
            <h2>Welcome Back! 👋</h2>
            <p>Plan your studies. Track your progress. Reach your goals.</p>
          </div>

          <div className="welcome-icon">📚</div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-icon" style={{ color: "#7e22ce" }}>◈</span>
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <span className="stat-icon" style={{ color: "#581c87" }}>●</span>
            <p>High Priority</p>
            <h2>{highCount}</h2>
          </div>

          <div className="stat-card">
            <span className="stat-icon" style={{ color: "#9333ea" }}>●</span>
            <p>Medium Priority</p>
            <h2>{mediumCount}</h2>
          </div>

          <div className="stat-card">
            <span className="stat-icon" style={{ color: "#c4b5fd" }}>●</span>
            <p>Low Priority</p>
            <h2>{lowCount}</h2>
          </div>
        </section>

        {/* ANALYTICS DASHBOARD */}
        <section className="analytics-section">
          <div className="analytics-heading">
            <div>
              <span className="section-label">YOUR PERFORMANCE</span>
              <h2>Study Analytics</h2>
              <p>Understand your study task distribution.</p>
            </div>

            <span className="analytics-icon">📊</span>
          </div>

          <div className="charts-grid">

            {/* PRIORITY DONUT CHART */}
            <div className="chart-card">
              <h3>Priority Distribution</h3>
              <p className="chart-subtitle">
                Breakdown of your study tasks
              </p>

              <div className="donut-wrapper">
                <div
                  className="donut-chart"
                  style={{
                    background: totalTasks
                      ? `conic-gradient(
                          #581c87 0% ${highPercent}%,
                          #9333ea ${highPercent}% ${highPercent + mediumPercent}%,
                          #c4b5fd ${highPercent + mediumPercent}% 100%
                        )`
                      : "#ede9fe"
                  }}
                >
                  <div className="donut-center">
                    <strong>{totalTasks}</strong>
                    <span>Total Tasks</span>
                  </div>
                </div>
              </div>

              <div className="chart-legend">
                <div>
                  <span className="legend-dot high-dot"></span>
                  High <strong>{highCount}</strong>
                </div>

                <div>
                  <span className="legend-dot medium-dot"></span>
                  Medium <strong>{mediumCount}</strong>
                </div>

                <div>
                  <span className="legend-dot low-dot"></span>
                  Low <strong>{lowCount}</strong>
                </div>
              </div>
            </div>

            {/* SUBJECT BAR CHART */}
            <div className="chart-card">
              <h3>Subject-wise Tasks</h3>
              <p className="chart-subtitle">
                Tasks assigned to each subject
              </p>

              {subjectStats.length === 0 ? (
                <div className="chart-empty">
                  <span>📚</span>
                  <p>Add tasks to view subject analytics.</p>
                </div>
              ) : (
                <div className="bar-chart">
                  {subjectStats.map((item) => (
                    <div className="bar-item" key={item.name}>
                      <div className="bar-info">
                        <span>{item.name}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${(item.count / maxSubjectCount) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* DAILY PROGRESS DASHBOARD */}
          <div className="daily-progress-section">
            <div className="daily-progress-heading">
              <div>
                <span className="section-label">
                  YOUR DAILY PERFORMANCE
                </span>
                <h3>Daily Progress Dashboard</h3>
                <p>Track your study progress day by day.</p>
              </div>

              <span className="analytics-icon">📈</span>
            </div>

            <div className="progress-date-picker">
              <label htmlFor="progressDate">Select Date</label>

              <input
                id="progressDate"
                type="date"
                value={selectedProgressDate}
                onChange={(e) => setSelectedProgressDate(e.target.value)}
              />
            </div>

            {progressLoading ? (
              <p className="progress-message">
                Loading daily progress...
              </p>
            ) : progressError ? (
              <p className="progress-error">{progressError}</p>
            ) : dailyProgress ? (
              <>
                <div className="daily-progress-grid">
                  <div className="daily-progress-card">
                    <span>📚</span>
                    <p>Total Sessions</p>
                    <h2>{dailyProgress.totalSessions}</h2>
                  </div>

                  <div className="daily-progress-card">
                    <span>✅</span>
                    <p>Completed Sessions</p>
                    <h2>{dailyProgress.completedSessions}</h2>
                  </div>

                  <div className="daily-progress-card">
                    <span>⏳</span>
                    <p>Pending Sessions</p>
                    <h2>{dailyProgress.pendingSessions}</h2>
                  </div>

                  <div className="daily-progress-card">
                    <span>⏱️</span>
                    <p>Total Study Time</p>
                    <h2>
                      {formatDuration(dailyProgress.totalStudyMinutes)}
                    </h2>
                  </div>

                  <div className="daily-progress-card">
                    <span>🎯</span>
                    <p>Completed Study Time</p>
                    <h2>
                      {formatDuration(dailyProgress.completedStudyMinutes)}
                    </h2>
                  </div>
                </div>

                <div className="completion-progress-card">
                  <div className="completion-progress-heading">
                    <h3>Daily Completion</h3>
                    <strong>
                      {dailyProgress.completionPercentage}%
                    </strong>
                  </div>

                  <div
                    className="progress-bar-track"
                    role="progressbar"
                    aria-valuenow={dailyProgress.completionPercentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label="Daily task completion"
                  >
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            Number(dailyProgress.completionPercentage) || 0
                          )
                        )}%`
                      }}
                    ></div>
                  </div>

                  <p>
                    {dailyProgress.completedSessions} out of{" "}
                    {dailyProgress.totalSessions} sessions completed.
                  </p>
                </div>
              </>
            ) : (
              <p className="progress-message">
                No daily progress data available.
              </p>
            )}
          </div>
        </section>

        {/* ADD / EDIT TASK */}
        <section className="panel">
          <div className="section-heading">
            <div>
              <span className="section-label">GET ORGANIZED</span>
              <h2>{editId ? "Edit Study Task" : "Create New Task"}</h2>
              <p>Enter your study details below.</p>
            </div>

            <span className="heading-icon">✍️</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Subject</label>

                <input
                  type="text"
                  placeholder="e.g. Computer Science"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Topic</label>

                <input
                  type="text"
                  placeholder="e.g. Database Management"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Study Date</label>

                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Reminder Time</label>

                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  required
                />

                <small>Display format: 12-hour AM/PM</small>
              </div>

              <div className="form-group">
                <label>Duration - Hours</label>

                <input
                  type="number"
                  min="0"
                  max="23"
                  placeholder="Enter hours"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Duration - Minutes</label>

                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                >
                  <option value="0">0 Minutes</option>
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="45">45 Minutes</option>
                </select>
              </div>

              <div className="form-group">
                <label>Priority Level</label>

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button className="primary-btn" type="submit">
                {editId ? "✓ Update Task" : "+ Add Study Task"}
              </button>

              {editId && (
                <button
                  className="cancel-btn"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* SEARCH AND FILTER */}
        <section className="panel">
          <div className="section-heading">
            <div>
              <span className="section-label">FIND YOUR TASKS</span>
              <h2>Search &amp; Filter</h2>
              <p>Quickly find the study tasks you need.</p>
            </div>

            <span className="heading-icon">🔎</span>
          </div>

          <div className="filter-grid">
            <div className="form-group">
              <label>Search</label>

              <input
                type="text"
                placeholder="Search subject or topic..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Priority</label>

              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label>Subject</label>

              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
              >
                <option value="All">All Subjects</option>

                {subjects.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="clear-btn"
            type="button"
            onClick={clearFilters}
          >
            ↻ Clear Filters
          </button>
        </section>

        {/* MY STUDY TASKS */}
        <section className="tasks-section">
          <div className="tasks-heading">
            <div>
              <span className="section-label">YOUR SCHEDULE</span>
              <h2>My Study Tasks</h2>
            </div>

            <span className="task-count">
              {filteredTasks.length} Tasks
            </span>
          </div>

          <div className="completion-summary">
            <div>
              <strong>{completedCount}</strong>
              <span>Completed</span>
            </div>

            <div>
              <strong>{pendingCount}</strong>
              <span>Pending</span>
            </div>
          </div>

          <div className="reminder-summary">
            <div>
              <strong>{dueNowCount}</strong>
              <span>Due Now</span>
            </div>

            <div>
              <strong>{overdueCount}</strong>
              <span>Overdue</span>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <span>📚</span>
              <h3>No study tasks found</h3>
              <p>Add a new task or adjust your search filters.</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map((task) => {
                const currentStatus =
                  task.status ||
                  (task.completed ? "Completed" : "Pending");

                const reminderStatus = getReminderStatus(task);

                return (
                  <div
                    className={`task-card ${
                      currentStatus === "Completed"
                        ? "completed-task"
                        : ""
                    }`}
                    key={task._id}
                  >
                    <div className="task-card-top">
                      <span className="task-book">📘</span>

                      <span
                        className={`priority-badge ${
                          (task.priority || "Medium").toLowerCase()
                        }`}
                      >
                        {task.priority || "Medium"} Priority
                      </span>
                    </div>

                    <h3>{task.subject}</h3>

                    <p className="task-topic">
                      <strong>Topic:</strong> {task.topic}
                    </p>

                    <div className="task-date">
                      📅{" "}
                      {task.date
                        ? new Date(task.date).toLocaleDateString()
                        : "Date not set"}
                    </div>

                    <div className="task-date">
                      ⏰ Reminder: {formatTime(task.reminderTime)}
                    </div>

                    <div className="task-date">
                      ⏳ Duration:{" "}
                      {formatDuration(Number(task.duration) || 0)}
                    </div>

                    <div className="reminder-status">
                      <strong>Reminder:</strong>

                      <span
                        className={`reminder-badge ${
                          reminderStatus.toLowerCase().replace(" ", "-")
                        }`}
                      >
                        {reminderStatus === "Due Now" && "⏰ "}
                        {reminderStatus === "Overdue" && "⚠️ "}
                        {reminderStatus === "Completed" && "✓ "}
                        {reminderStatus}
                      </span>
                    </div>

                    <div className="task-status">
                      <strong>Status:</strong>{" "}

                      <span
                        className={`status-badge ${
                          currentStatus.toLowerCase()
                        }`}
                      >
                        {currentStatus === "Completed"
                          ? "✓ Completed"
                          : "● Pending"}
                      </span>
                    </div>

                    <div className="task-actions">
                      <button
                        className="status-btn"
                        type="button"
                        onClick={() => toggleTaskStatus(task)}
                      >
                        {currentStatus === "Completed"
                          ? "↩ Mark Pending"
                          : "✓ Mark Completed"}
                      </button>

                      <button
                        className="edit-btn"
                        type="button"
                        onClick={() => editTask(task)}
                      >
                        ✎ Edit
                      </button>

                      <button
                        className="delete-btn"
                        type="button"
                        onClick={() => deleteTask(task._id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <p>
          © 2026 Smart Study Planner | Learn • Plan • Achieve 🌿
        </p>
      </footer>
    </div>
  );
}

export default App;
