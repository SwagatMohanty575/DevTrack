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


3. Configure the frontend
bash
cd ../client
npm install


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
Code0 was incorporated into the DevTrack development workflow as an AI-assisted development tool to support code understanding, implementation, debugging, and code quality improvements. Rather than relying on AI-generated code without verification, the development process involved reviewing suggestions, understanding the underlying implementation, integrating relevant changes, and independently validating the resulting application behaviour.

1. Application Architecture Understanding and Code Exploration
Objective: Understand the existing project structure and identify how different application modules interact.
Code0 was used to assist with exploring the MERN application architecture, understanding the separation between the React frontend and Express backend, and examining the responsibilities of different modules.
The analysis focused on:
-React component organization and application routing.
-Backend MVC-inspired architecture.
-Relationships between routes, controllers, models, middleware, and services.
-Frontend-to-backend API communication.
-MongoDB models and their relationships.
Independent verification: The identified file structure, imports, route registrations, and data flow were reviewed directly in VS Code to ensure that the architectural understanding matched the actual implementation.

2. Backend API Development and Integration
Objective: Develop structured RESTful APIs for the application's core functionality.
Code0 was used to assist with backend development tasks involving Express routes, controllers, request handling, and database operations.

The development areas included:
-Authentication and user registration.
-Project creation and management.
-Task creation, assignment, and status updates.
-Comment and reply management.
-Notification generation and retrieval.
-Dashboard data aggregation.

Attention was given to request validation, response structures, error handling, and the separation of business logic from route definitions.
Independent verification: API endpoints were reviewed and tested using Postman. Request payloads, HTTP status codes, response objects, authentication requirements, and MongoDB persistence were checked independently.

3. React Component Development and Frontend Integration
Objective: Build an interactive frontend connected to the backend APIs.
Code0 was used to assist with React component development and frontend implementation tasks.

The areas of focus included:
-Reusable UI components.
-Login and registration interfaces.
-Role-aware navigation and protected routes.
-Project and task management interfaces.
-Dashboard statistics and data presentation.
-API integration and loading/error states.

The frontend was structured around reusable components and shared authentication context to maintain consistency across application pages.
Independent verification: Components were reviewed in the browser, API integration was checked against actual backend responses, and user interactions were tested across different roles.

4. Debugging and Code Quality Improvements
Objective: Identify implementation issues and improve code reliability.
Code0 was used to assist with investigating development issues, understanding potential causes, and evaluating possible corrections.

The debugging workflow focused on:
-Identifying incorrect API integrations.
-Reviewing component behaviour and state management.
-Examining backend request and response handling.
-Checking authentication and authorization logic.
-Improving code readability and modularity.

Independent verification: Suggested changes were reviewed before integration. Application behaviour was rechecked after corrections, and relevant frontend and backend workflows were executed to ensure that changes did not introduce regressions.

5. Testing and Implementation Verification
Objective: Validate the application after development and debugging.
Code0-assisted development activities were supplemented by independent testing of the application's major workflows.

The verification process covered:
-Registration and login.
-Role-based access restrictions.
-Project and task operations.
-Task assignments and workflow transitions.
-Comments and notifications.
-Dashboard analytics.
-API responses and database persistence.

Independent verification: Postman was used for API testing, while the browser was used for frontend workflow testing. MongoDB records and server responses were examined to validate data persistence and application behaviour.
Development Approach and Responsible AI Usage
Code0 served as a development assistant rather than a replacement for engineering decisions. AI suggestions were treated as proposals that required review, integration, and verification.
The final implementation was evaluated through direct code inspection, API testing, database validation, and frontend workflow testing. Particular attention was given to understanding authentication, role-based authorization, API communication, database operations, and application architecture.

The objective was to use AI assistance to improve development efficiency while maintaining independent technical understanding and ownership of the implementation.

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
