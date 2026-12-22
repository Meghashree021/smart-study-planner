# Smart Study Planner

## Project Description

Smart Study Planner is a web-based application developed using the MERN Stack. It helps students organize their study schedules, manage study sessions, set reminders, and monitor their daily study progress.

## Objectives

- To help students plan their daily study activities.
- To manage study sessions efficiently.
- To track completed and pending study tasks.
- To improve time management and productivity.
- To monitor daily study performance.

## Technologies Used

**Frontend:**
- React.js
- HTML
- CSS
- JavaScript

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB

**Tools:**
- Visual Studio Code
- Postman
- Git and GitHub
- MongoDB Atlas

## Features

1. **User Authentication**
   - User registration and login.
   - Secure password hashing.
   - JWT-based authentication.

2. **Study Session Management**
   - Add new study sessions.
   - Edit existing sessions.
   - Delete study sessions.
   - Mark sessions as completed or pending.

3. **Study Reminders**
   - Set reminder times.
   - View upcoming, overdue, and completed reminders.

4. **Daily Progress Dashboard**
   - View total study sessions.
   - Track completed and pending sessions.
   - Calculate total study time.
   - Monitor completed study time.
   - View daily completion percentage.

5. **Search and Filter**
   - Search study sessions.
   - Filter sessions based on status and priority.

6. **Progress Visualization**
   - View study progress using charts.
   - Analyze study priorities and subjects.

## Project Structure

```text
smart-study-planner/
│
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── Auth.jsx
│       └── Auth.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── .gitignore
├── package.json
└── package-lock.json
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Meghashree021/smart-study-planner.git
```

### 2. Navigate to the Project

```bash
cd smart-study-planner
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the server folder.

Add your MongoDB connection string and JWT secret using the variable names expected by your backend configuration.

### 5. Start the Backend

Run the start script configured in `server/package.json`.

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd smart-study-planner/client
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Database

MongoDB Atlas is used to store user information and study session details.

## Author

**Megha Shree**

III B.Sc. Computer Science (Artificial Intelligence)

2024–2027

## GitHub Repository

https://github.com/Meghashree021/smart-study-planner
## AI Prompts Used During Development

### Prompt 1: Frontend Development
**Prompt:** Create a responsive Smart Study Planner dashboard using React with a modern purple theme. Include a form to add study sessions and display study tasks.

**Changes made:** Customized the UI with a Royal Plum purple theme and adjusted the layout.

### Prompt 2: Backend Development
**Prompt:** Develop REST API endpoints using Node.js and Express for creating, reading, updating and deleting study sessions. Connect the application to MongoDB.

**Changes made:** Updated the API routes and connected them with the MongoDB database.

### Prompt 3: User Authentication
**Prompt:** Implement user registration and login using React, Express, MongoDB, bcryptjs and JWT authentication.

**Changes made:** Integrated authentication with the frontend and protected the task routes.

### Prompt 4: Daily Progress Dashboard
**Prompt:** Create a daily progress dashboard that displays total study sessions, completed sessions, pending sessions and total study time.

**Changes made:** Connected the dashboard to the backend progress API and corrected the progress calculations.
## Test Login

Email: demo@gmail.com

Password: Demo@123
