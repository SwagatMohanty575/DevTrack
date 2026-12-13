import express from "express";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All notification routes require authentication.
router.use(protect);

// GET /api/notifications
router.get("/", getNotifications);

// GET /api/notifications/unread-count
router.get("/unread-count", getUnreadNotificationCount);

// PATCH /api/notifications/read-all
router.patch("/read-all", markAllNotificationsAsRead);

// PATCH /api/notifications/:notificationId/read
router.patch("/:notificationId/read", markNotificationAsRead);

export default router;