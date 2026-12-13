import express from "express";

import {
  getDashboardAnalytics,
} from "../controllers/dashboardController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All dashboard routes require authentication.
router.use(protect);

// GET /api/dashboard
router.get("/", getDashboardAnalytics);

export default router;