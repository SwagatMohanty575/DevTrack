DevTrack – Developer Project & Issue Management Platform
A full-stack MERN application for project management, issue tracking, team collaboration, and development workflow monitoring.**

Overview

DevTrack is a web-based project and issue management platform designed to streamline software development workflows. It provides a centralized workspace where teams can organize projects, manage tasks, track development progress, collaborate through discussions, and monitor project activities.

The platform implements three user roles: **Admin, Project Manager, and Developer**, with role-based access and permissions.

Features

Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.

Project Management
- Create, view, update, and archive projects.
- Define project descriptions, statuses, and timelines.
- Manage project members.
- Control project access based on user roles.

Task & Issue Management
- Create Features, Bugs, and Improvements.
- Assign tasks to developers.
- Set priorities and due dates.
- Track tasks through Backlog, To Do, In Progress, In Review, and Done.
- Unique task identifiers and task filtering.

Team Collaboration
- Project membership management.
- Comments and threaded replies.
- Project activity logs.
- In-app notifications for important events.

Dashboard & Analytics
- Project and task statistics.
- Task status and priority distributions.
- Completion rate and overdue task tracking.
- Team workload overview.

Technology Stack
Layer                Technologies 
| Frontend           | React.js, JavaScript, CSS |
| Backend            | Node.js, Express.js |
| Database           | MongoDB, Mongoose |
| Authentication     | JWT, bcrypt |
| Routing            | React Router |
| Icons              | Lucide React |
| API Architecture   | RESTful APIs |
| Development Tools  | VS Code, Git, GitHub, Code0 |

Application Architecture-
DevTrack follows a modular MVC-inspired backend architecture.
Frontend: React-based component architecture for user interfaces and application navigation.
Backend: Express.js routes and controllers handle API requests and business logic.
Models: Mongoose schemas define data structures and database relationships.
Middleware: Handles authentication, authorization, and error processing.
Services: Encapsulate reusable operations such as notifications and activity logging.
Database: MongoDB provides persistent storage for users, projects, tasks, comments, and notifications.

Project Structure

```text
DevTrack/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── validators/
│   └── server.js
│
└── .gitignore
```

Installation & Setup

Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

1. Clone the repository

bash
git clone https://github.com/SwagatMohanty575/DevTrack.git
cd DevTrack


2. Configure the backend

bash
cd server
npm install


Create a `.env` file inside the `server` directory:

env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

3. Configure the frontend

```bash
cd ../client
npm install
```

Create a `.env` file inside the `client` directory:


VITE_API_URL=http://localhost:5000/api


4. Start the backend

Open a terminal in the `server` directory:

bash
npm run dev


5. Start the frontend

Open another terminal in the `client` directory:

bash
npm run dev


Open the application at:

http://localhost:5173

API Overview

The backend exposes RESTful API endpoints for:

Module            |Base Endpoint 
| Authentication  | `/api/auth` |
| Projects        | `/api/projects` |
| Tasks           | `/api/tasks` |
| Comments        | `/api/tasks/:taskId/comments` |
| Notifications   | `/api/notifications` |
| Dashboard       | `/api/dashboard` |
| Activity Logs   | `/api/projects/:projectId/activities` |

Protected endpoints require a valid JWT bearer token.

Testing & Debugging

The application is tested through frontend workflow verification and backend API testing.

Testing covers:
- User registration, login, and session management.
- Role-based access and authorization.
- Project and task creation and management.
- Task assignments and status transitions.
- Comments, replies, and notifications.
- Database persistence and API response validation.
- Invalid inputs and unauthorized requests.

See [TESTING.md](TESTING.md) for detailed test cases and results.

AI-Assisted Development – Code0

Code0, the VS Code AI development extension, was used during development to assist with selected implementation, code understanding, debugging, and development activities.

The following activities should document actual Code0 usage:
1. Application Architecture:** Describe how Code0 assisted with understanding or reviewing the application structure.
2. Backend Development:** Describe an actual API, controller, or backend implementation task assisted by Code0.
3. Frontend Development:** Describe an actual React component or UI development task assisted by Code0.
4. Debugging & Refactoring:** Document an actual issue investigated or code improvement assisted by Code0.
5. Testing & Verification:** Explain any actual testing assistance and how the result was independently verified.

All implementation decisions, API behaviour, and application workflows should be independently understood and verified.

Future Improvements
- Global search across projects and tasks.
- Real-time notifications using WebSockets.
- Enhanced reporting and analytics.
- Automated testing and CI/CD integration.
- Advanced team and project administration.

Author
Swagat Mohanty
B.Tech – Computer Science and Engineering (Data Science)
Manipal University Jaipur

DevTrack – Bringing projects, tasks, and development teams together.
