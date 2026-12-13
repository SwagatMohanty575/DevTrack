import express from "express";
import mongoose from "mongoose";

import ActivityLog from "../models/ActivityLog.js";
import Project from "../models/Project.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// GET /api/projects/:projectId/activities
router.get("/projects/:projectId/activities", async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100
    );

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const isAdmin = req.user.role === "Admin";

    const isProjectOwner =
      req.user.role === "Project Manager" &&
      project.createdBy.toString() === req.user._id.toString();

    const isMember = project.members.some(
      (memberId) => memberId.toString() === req.user._id.toString()
    );

    if (!isAdmin && !isProjectOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this project's activities.",
      });
    }

    const filter = {
      project: projectId,
    };

    const [activities, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate("actor", "name email role")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ActivityLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: activities.length,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      activities,
    });
  } catch (error) {
    next(error);
  }
});

export default router;