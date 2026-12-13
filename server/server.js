
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

// Error middleware
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

// Load environment variables
dotenv.config();

const app = express();

// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevTrack backend is running!",
  });
});

// ==========================================
// API ROUTES
// ==========================================

// 1. Authentication and User Management
app.use("/api/auth", authRoutes);

// 2. Project Management
app.use("/api/projects", projectRoutes);

// 3. Task and Issue Management
app.use("/api/tasks", taskRoutes);

// 4. Comments and Collaboration
app.use("/api", commentRoutes);

// 5. Activity Logs and Audit Trail
app.use("/api", activityRoutes);

// 6. Notifications
app.use("/api/notifications", notificationRoutes);

// 7. Dashboard Analytics
app.use("/api/dashboard", dashboardRoutes);

// ==========================================
// ERROR HANDLING MIDDLEWARE
// ==========================================

app.use(notFound);
app.use(errorHandler);

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
