# Smart Study Planner

## Project Description

Smart Study Planner is a web-based application developed using the MERN Stack. It helps students organize their study schedules, manage study sessions and track their daily study progress.

## Features

- User Registration and Login
- Secure User Authentication using JWT
- Add, View, Edit and Delete Study Sessions
- Manage Study Session Status (Pending/Completed)
- Set Study Date and Reminder Time
- Set Study Duration and Priority
- Search and Filter Study Sessions
- Daily Progress Dashboard
- Track Completed and Pending Sessions
- View Total Study Time and Completion Percentage

## Technologies Used

**Frontend:**
- React.js
- HTML
- CSS
- JavaScript
- Vite

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB Atlas

**Authentication:**
- JSON Web Token (JWT)
- bcryptjs

**Development Tools:**
- Visual Studio Code
- Postman
- Git and GitHub
- Google Chrome

## Project Structure

```text
smart-study-planner/
│
├── client/
│   └── src/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
│
├── screenshots/
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- MongoDB Atlas Account
- Git

### 1. Clone the Repository

```bash
git clone(https://github.com/Meghashree021/smart-study-planner.git)
cd smart-study-planner
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the server folder.

Add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Do not upload the `.env` file to GitHub.

### 4. Start the Backend

```bash
node server.js
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local application using the URL displayed in the terminal.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login user |

### Study Sessions

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Get user study sessions |
| POST | /api/tasks | Create a study session |
| PUT | /api/tasks/:id | Update a study session |
| DELETE | /api/tasks/:id | Delete a study session |

### Progress

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/progress/daily?date=YYYY-MM-DD | Get daily study progress |

**Note:** Authentication is required for protected study session and progress endpoints.

## Test Login

Email: demo@gmail.com

Password: Demo@123

## Screenshots

Application screenshots are available in the `screenshots` folder.

1. Login Page
2. Dashboard
3. Add Study Session
4. Task Management
5. Daily Progress Summary

## AI Prompts Used During Development

### Prompt 1: Frontend Development

**Prompt:** Create a responsive Smart Study Planner dashboard using React with a modern purple theme. Include a form to add study sessions and display study tasks.

**Changes made:** Customized the interface with a Royal Plum purple theme and adjusted the layout.

### Prompt 2: Backend Development

**Prompt:** Develop REST API endpoints using Node.js and Express for creating, reading, updating and deleting study sessions. Connect the application to MongoDB.

**Changes made:** Updated the API routes and connected them with the MongoDB database.

### Prompt 3: User Authentication

**Prompt:** Implement user registration and login using React, Express, MongoDB, bcryptjs and JWT authentication.

**Changes made:** Integrated authentication with the frontend and protected the task routes.

### Prompt 4: Daily Progress Dashboard

**Prompt:** Create a daily progress dashboard that displays total study sessions, completed sessions, pending sessions and total study time.

**Changes made:** Connected the dashboard to the backend progress API and corrected the progress calculations.

## Application Access

**GitHub Repository:**(https://github.com/Meghashree021/smart-study-planner.git)

**Live Application:** Not deployed. The application can be demonstrated locally through a screen recording.

##**DEMO VIDEO**:[https://drive.google.com/file/d/1Y73auil62BetiRVKd-fc9xi09kZEzgLJ/view?usp=drivesdk]

## Conclusion

The Smart Study Planner helps students organize their study activities, manage their daily schedules and monitor their learning progress through a simple and user-friendly interface.
