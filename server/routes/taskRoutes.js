
import express from "express";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every task route requires authentication
router.use(protect);

// Create a task
router.post("/", createTask);

// Get tasks with filters and pagination
router.get("/", getTasks);

// Get a single task
router.get("/:id", getTaskById);

// Update a task
router.patch("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);

export default router;
