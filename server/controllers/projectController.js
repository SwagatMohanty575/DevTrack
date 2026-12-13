import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";
import recordActivity from "../services/activityService.js";
import {
  createNotification,
} from "../services/notificationService.js";

// Check whether the logged-in user can manage a project
const canManageProject = (project, user) => {
  if (user.role === "Admin") {
    return true;
  }

  return (
    user.role === "Project Manager" &&
    project.createdBy.toString() === user._id.toString()
  );
};

// Find a project and verify that the user can access it
const getAccessibleProject = async (projectId, user) => {
  const project = await Project.findById(projectId);

  if (!project || project.isArchived) {
    return null;
  }

  if (user.role === "Admin" || canManageProject(project, user)) {
    return project;
  }

  const isMember = project.members.some(
    (memberId) => memberId.toString() === user._id.toString()
  );

  return isMember ? project : null;
};

// ==========================================
// CREATE PROJECT
// ==========================================

export const createProject = async (req, res, next) => {
  try {
    const {
      name,
      description,
      status,
      startDate,
      dueDate,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    if (
      status &&
      !["Planning", "Active", "On Hold", "Completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project status",
      });
    }

    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedDueDate = dueDate ? new Date(dueDate) : null;

    if (
      (parsedStartDate && Number.isNaN(parsedStartDate.getTime())) ||
      (parsedDueDate && Number.isNaN(parsedDueDate.getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project date",
      });
    }

    if (
      parsedStartDate &&
      parsedDueDate &&
      parsedDueDate < parsedStartDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before start date",
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      status,
      startDate: parsedStartDate,
      dueDate: parsedDueDate,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET ALL ACCESSIBLE PROJECTS
// ==========================================

export const getProjects = async (req, res, next) => {
  try {
    const filter = {
      isArchived: false,
    };

    // Admin can view all projects
    if (req.user.role !== "Admin") {
      filter.$or = [
        { createdBy: req.user._id },
        { members: req.user._id },
      ];
    }

    const projects = await Project.find(filter)
      .populate("createdBy", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET SINGLE PROJECT
// ==========================================

export const getProjectById = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(
      req.params.id,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await project.populate("createdBy", "name email role");
    await project.populate("members", "name email role");

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE PROJECT
// ==========================================

export const updateProject = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(
      req.params.id,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!canManageProject(project, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this project",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "status",
      "startDate",
      "dueDate",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }

    if (!project.name || !project.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name cannot be empty",
      });
    }

    if (
      !["Planning", "Active", "On Hold", "Completed"].includes(project.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project status",
      });
    }

    if (
      project.startDate &&
      project.dueDate &&
      new Date(project.dueDate) < new Date(project.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before start date",
      });
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ARCHIVE PROJECT
// ==========================================

export const archiveProject = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(
      req.params.id,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!canManageProject(project, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot archive this project",
      });
    }

    project.isArchived = true;
    project.archivedAt = new Date();

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project archived successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ADD MEMBER TO PROJECT
// ==========================================

export const addProjectMember = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(
      req.params.id,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!canManageProject(project, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this project's members",
      });
    }

    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const member = await User.findById(userId);

    if (!member || !member.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active user not found",
      });
    }

    // Only Developers can be added as project members
    if (member.role !== "Developer") {
      return res.status(400).json({
        success: false,
        message: "Only Developer accounts can be added as members",
      });
    }

    const alreadyMember = project.members.some(
      (id) => id.toString() === userId
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a project member",
      });
    }

    project.members.push(member._id);

    await project.save();

    // Notify the newly added project member.
    await createNotification({
      recipient: member._id,
      actor: req.user._id,
      project: project._id,
      type: "PROJECT_MEMBER_ADDED",
      title: "Added to a project",
      message: `${req.user.name} added you to project "${project.name}"`,
      link: "/projects",
    });

    return res.status(200).json({
      success: true,
      message: "Member added successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// REMOVE MEMBER FROM PROJECT
// ==========================================

export const removeProjectMember = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(
      req.params.id,
      req.user
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!canManageProject(project, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this project's members",
      });
    }

    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const isMember = project.members.some(
      (id) => id.toString() === userId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "User is not a member of this project",
      });
    }

    // Capture the member ID before removing them.
    const memberId = userId;

    project.members = project.members.filter(
      (id) => id.toString() !== userId
    );

    await project.save();

    // Notify the removed project member.
    await createNotification({
      recipient: memberId,
      actor: req.user._id,
      project: project._id,
      type: "PROJECT_MEMBER_REMOVED",
      title: "Removed from a project",
      message: `${req.user.name} removed you from project "${project.name}"`,
      link: "/projects",
    });

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};