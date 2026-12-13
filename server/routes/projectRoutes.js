
import express from "express";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  archiveProject,
  addProjectMember,
  removeProjectMember,
} from "../controllers/projectController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All project routes require authentication
router.use(protect);

// Create a project
router.post(
  "/",
  authorize("Admin", "Project Manager"),
  createProject
);

// Get all accessible projects
router.get("/", getProjects);

// Get one project
router.get("/:id", getProjectById);

// Update a project
router.patch(
  "/:id",
  authorize("Admin", "Project Manager"),
  updateProject
);

// Archive a project
router.patch(
  "/:id/archive",
  authorize("Admin", "Project Manager"),
  archiveProject
);

// Add a developer to a project
router.post(
  "/:id/members/:userId",
  authorize("Admin", "Project Manager"),
  addProjectMember
);

// Remove a developer from a project
router.delete(
  "/:id/members/:userId",
  authorize("Admin", "Project Manager"),
  removeProjectMember
);

export default router;
