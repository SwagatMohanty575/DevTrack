
import express from "express";

import {
  createComment,
  getTaskComments,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All comment routes require authentication
router.use(protect);

// Get comments belonging to a task
router.get(
  "/tasks/:taskId/comments",
  getTaskComments
);

// Add a comment or reply
router.post(
  "/tasks/:taskId/comments",
  createComment
);

// Edit an existing comment
router.patch(
  "/:commentId",
  updateComment
);

// Delete a comment and its replies
router.delete(
  "/:commentId",
  deleteComment
);

export default router;
