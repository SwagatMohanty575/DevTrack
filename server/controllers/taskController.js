import mongoose from "mongoose";

import Task from "../models/Task.js";
import TaskCounter from "../models/TaskCounter.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import recordActivity from "../services/activityService.js";
import {
  createNotification,
  createNotificationsForUsers,
} from "../services/notificationService.js";

// ==========================================
// CONSTANTS
// ==========================================

const allowedTransitions = {
  Backlog: ["To Do"],
  "To Do": ["Backlog", "In Progress"],
  "In Progress": ["To Do", "In Review"],
  "In Review": ["In Progress", "Done"],
  Done: ["In Progress"],
};

const allowedStatuses = [
  "Backlog",
  "To Do",
  "In Progress",
  "In Review",
  "Done",
];

const allowedTypes = [
  "Feature",
  "Bug",
  "Improvement",
];

const allowedPriorities = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

const allowedSortFields = [
  "createdAt",
  "updatedAt",
  "dueDate",
  "priority",
  "title",
];

// ==========================================
// HELPER: STATUS TRANSITION VALIDATION
// ==========================================

const isValidStatusTransition = (currentStatus, newStatus) => {
  if (currentStatus === newStatus) {
    return true;
  }

  return allowedTransitions[currentStatus]?.includes(newStatus) ?? false;
};

// ==========================================
// HELPER: CHECK PROJECT MANAGEMENT PERMISSION
// ==========================================

const canManageProject = (project, user) => {
  return (
    user.role === "Admin" ||
    (
      user.role === "Project Manager" &&
      project.createdBy.toString() === user._id.toString()
    )
  );
};

// ==========================================
// HELPER: CHECK PROJECT ACCESS
// ==========================================

const canAccessProject = (project, user) => {
  if (canManageProject(project, user)) {
    return true;
  }

  return project.members.some(
    (memberId) => memberId.toString() === user._id.toString()
  );
};

// ==========================================
// HELPER: GET ACCESSIBLE PROJECT
// ==========================================

const getAccessibleProject = async (projectId, user) => {
  if (!mongoose.isValidObjectId(projectId)) {
    return null;
  }

  const project = await Project.findById(projectId);

  if (!project || project.isArchived) {
    return null;
  }

  return canAccessProject(project, user) ? project : null;
};

// ==========================================
// HELPER: GENERATE UNIQUE TASK KEY
// ==========================================

const generateTaskKey = async (project) => {
  const projectPrefix = project.name
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, 3)
    .toUpperCase() || "PRJ";

  // Include part of the project ID to avoid collisions
  const projectSuffix = project._id
    .toString()
    .slice(-4)
    .toUpperCase();

  const counter = await TaskCounter.findOneAndUpdate(
    { projectId: project._id },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  return `${projectPrefix}-${projectSuffix}-${counter.sequence}`;
};

// ==========================================
// HELPER: VALIDATE TASK ASSIGNEE
// ==========================================

const validateAssignee = async (assigneeId, project) => {
  if (!mongoose.isValidObjectId(assigneeId)) {
    return {
      valid: false,
      message: "Invalid assignee ID",
    };
  }

  const developer = await User.findById(assigneeId);

  if (!developer || !developer.isActive) {
    return {
      valid: false,
      message: "Developer not found or inactive",
    };
  }

  if (developer.role !== "Developer") {
    return {
      valid: false,
      message: "Tasks can only be assigned to Developers",
    };
  }

  const isMember = project.members.some(
    (memberId) => memberId.toString() === assigneeId.toString()
  );

  if (!isMember) {
    return {
      valid: false,
      message: "Developer must be a member of this project",
    };
  }

  return {
    valid: true,
    developer,
  };
};

// ==========================================
// HELPER: POPULATE TASK DETAILS
// ==========================================

const populateTask = (query) => {
  return query
    .populate("project", "name status")
    .populate("assignee", "name email role")
    .populate("reporter", "name email role");
};

// ==========================================
// CREATE TASK
// ==========================================

export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      projectId,
      type,
      priority,
      assignee,
      dueDate,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "Project ID is required",
      });
    }

    const project = await getAccessibleProject(projectId, req.user);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or access denied",
      });
    }

    if (!canManageProject(project, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Only project managers and admins can create tasks",
      });
    }

    if (type && !allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task type",
      });
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    let parsedDueDate = null;

    if (dueDate) {
      parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date",
        });
      }
    }

    if (assignee) {
      const validation = await validateAssignee(assignee, project);

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }
    }

    const taskKey = await generateTaskKey(project);

    const task = await Task.create({
      taskKey,
      title: title.trim(),
      description,
      project: project._id,
      type,
      priority,
      assignee: assignee || null,
      reporter: req.user._id,
      dueDate: parsedDueDate,
    });

    // Populate task details only once
    const populatedTask = await populateTask(
      Task.findById(task._id)
    );

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET TASKS WITH SEARCH, FILTERS AND PAGINATION
// ==========================================

export const getTasks = async (req, res, next) => {
  try {
    const {
      projectId,
      status,
      priority,
      type,
      assignee,
      search,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    // Find projects accessible to the current user
    const projectFilter = {
      isArchived: false,
    };

    if (req.user.role !== "Admin") {
      projectFilter.$or = [
        { createdBy: req.user._id },
        { members: req.user._id },
      ];
    }

    const accessibleProjects = await Project.find(
      projectFilter
    ).select("_id");

    const accessibleProjectIds = accessibleProjects.map(
      (project) => project._id
    );

    filter.project = {
      $in: accessibleProjectIds,
    };

    // Filter by project
    if (projectId) {
      if (!mongoose.isValidObjectId(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID",
        });
      }

      filter.project = {
        $in: accessibleProjectIds.filter(
          (id) => id.toString() === projectId
        ),
      };
    }

    // Filter by status
    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status",
        });
      }

      filter.status = status;
    }

    // Filter by priority
    if (priority) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task priority",
        });
      }

      filter.priority = priority;
    }

    // Filter by type
    if (type) {
      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task type",
        });
      }

      filter.type = type;
    }

    // Filter by assignee
    if (assignee) {
      if (!mongoose.isValidObjectId(assignee)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }

      filter.assignee = assignee;
    }

    // Search task title and description
    if (search) {
      filter.$text = {
        $search: search,
      };
    }

    // Developers only see tasks assigned to them
    if (req.user.role === "Developer") {
      filter.assignee = req.user._id;
    }

    // Validate sorting
    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting field",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be asc or desc",
      });
    }

    // Validate pagination
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
      !Number.isInteger(parsedPage) ||
      !Number.isInteger(parsedLimit) ||
      parsedPage < 1 ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    const sort = {
      [sortBy]: order === "asc" ? 1 : -1,
    };

    const total = await Task.countDocuments(filter);

    const tasks = await populateTask(
      Task.find(filter)
        .sort(sort)
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit)
    );

    return res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: parsedPage,
      totalPages: Math.ceil(total / parsedLimit),
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET SINGLE TASK
// ==========================================

export const getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await populateTask(
      Task.findById(req.params.id)
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project._id);

    if (
      !project ||
      project.isArchived ||
      !canAccessProject(project, req.user)
    ) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Developers can only view their assigned tasks
    if (
      req.user.role === "Developer" &&
      task.assignee?._id.toString() !== req.user._id.toString()
    ) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE TASK
// ==========================================

export const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (
      !project ||
      project.isArchived ||
      !canAccessProject(project, req.user)
    ) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const isManager = canManageProject(project, req.user);

    const isAssignee =
      task.assignee?.toString() === req.user._id.toString();

    if (!isManager && !isAssignee) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this task",
      });
    }

    // Capture previous values before applying updates.
    const previousAssignee = task.assignee
      ? task.assignee.toString()
      : null;

    const previousStatus = task.status;

    // Developers can update only task status
    const allowedFields = isManager
      ? [
          "title",
          "description",
          "type",
          "priority",
          "dueDate",
          "assignee",
          "status",
        ]
      : ["status"];

    // IMPORTANT: Validate status transition BEFORE modifying task
    if (
      req.body.status !== undefined &&
      !isValidStatusTransition(task.status, req.body.status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot move task from ${task.status} to ${req.body.status}`,
      });
    }

    // Update only permitted fields
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    if (!task.title || !task.title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot be empty",
      });
    }

    // Validate status
    if (
      req.body.status !== undefined &&
      !allowedStatuses.includes(req.body.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    // Validate type
    if (
      req.body.type !== undefined &&
      !allowedTypes.includes(req.body.type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task type",
      });
    }

    // Validate priority
    if (
      req.body.priority !== undefined &&
      !allowedPriorities.includes(req.body.priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      });
    }

    // Validate new assignee
    if (req.body.assignee !== undefined) {
      if (req.body.assignee === null || req.body.assignee === "") {
        task.assignee = null;
      } else {
        const validation = await validateAssignee(
          req.body.assignee,
          project
        );

        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: validation.message,
          });
        }
      }
    }

    // Validate due date
    if (req.body.dueDate !== undefined) {
      if (req.body.dueDate === null || req.body.dueDate === "") {
        task.dueDate = null;
      } else {
        const parsedDate = new Date(req.body.dueDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid due date",
          });
        }

        task.dueDate = parsedDate;
      }
    }

    // Track task completion
    if (req.body.status !== undefined) {
      if (req.body.status === "Done") {
        task.completedAt = new Date();
      } else {
        task.completedAt = null;
      }
    }

    await task.save();

    // Notify the newly assigned developer when assignment changes.
    const newAssignee = task.assignee
      ? task.assignee.toString()
      : null;

    if (previousAssignee !== newAssignee && newAssignee) {
      await createNotification({
        recipient: newAssignee,
        actor: req.user._id,
        project: task.project,
        task: task._id,
        type: "TASK_ASSIGNED",
        title: "New task assigned",
        message: `${req.user.name} assigned you task ${task.taskKey}: ${task.title}`,
        link: "/tasks",
      });
    }

    // Notify the reporter and assignee when task status changes.
    if (previousStatus !== task.status) {
      await createNotificationsForUsers({
        recipients: [
          task.reporter,
          task.assignee,
        ],
        actor: req.user._id,
        project: task.project,
        task: task._id,
        type: "TASK_STATUS_CHANGED",
        title: "Task status updated",
        message: `${req.user.name} changed ${task.taskKey} status to ${task.status}`,
        link: "/tasks",
      });
    }

    const updatedTask = await populateTask(
      Task.findById(task._id)
    );

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE TASK
// ==========================================

export const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (
      !project ||
      project.isArchived ||
      !canManageProject(project, req.user)
    ) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};