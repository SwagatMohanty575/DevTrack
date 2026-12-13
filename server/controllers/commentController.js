import mongoose from "mongoose";

import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import recordActivity from "../services/activityService.js";
import {
  createNotificationsForUsers,
} from "../services/notificationService.js";

// ==========================================
// HELPER: CHECK PROJECT ACCESS
// ==========================================

const canAccessProject = (project, user) => {
  if (user.role === "Admin") {
    return true;
  }

  if (
    user.role === "Project Manager" &&
    project.createdBy.toString() === user._id.toString()
  ) {
    return true;
  }

  return project.members.some(
    (memberId) => memberId.toString() === user._id.toString()
  );
};

// ==========================================
// HELPER: CHECK COMMENT MODERATION PERMISSION
// ==========================================

const canModerateComments = (project, user) => {
  return (
    user.role === "Admin" ||
    (
      user.role === "Project Manager" &&
      project.createdBy.toString() === user._id.toString()
    )
  );
};

// ==========================================
// HELPER: GET ACCESSIBLE TASK
// ==========================================

const getAccessibleTask = async (taskId, user) => {
  if (!mongoose.isValidObjectId(taskId)) {
    return null;
  }

  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  const project = await Project.findById(task.project);

  if (
    !project ||
    project.isArchived ||
    !canAccessProject(project, user)
  ) {
    return null;
  }

  return { task, project };
};

// ==========================================
// HELPER: POPULATE COMMENT DETAILS
// ==========================================

const populateComment = (query) => {
  return query
    .populate("author", "name email role")
    .populate("parentComment", "content author createdAt");
};

// ==========================================
// CREATE COMMENT OR REPLY
// ==========================================

export const createComment = async (req, res, next) => {
  try {
    const { content, parentComment } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    if (content.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 3000 characters",
      });
    }

    const result = await getAccessibleTask(
      req.params.taskId,
      req.user
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const { task, project } = result;

    let parentId = null;

    // Validate parent comment when creating a reply
    if (parentComment) {
      if (!mongoose.isValidObjectId(parentComment)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent comment ID",
        });
      }

      const parent = await Comment.findOne({
        _id: parentComment,
        task: task._id,
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent comment not found for this task",
        });
      }

      parentId = parent._id;
    }

    // Create the comment
    const comment = await Comment.create({
      content: content.trim(),
      task: task._id,
      project: project._id,
      author: req.user._id,
      parentComment: parentId,
    });

    // Notify the task reporter and assignee about the new comment.
    await createNotificationsForUsers({
      recipients: [
        task.reporter,
        task.assignee,
      ],
      actor: req.user._id,
      project: project._id,
      task: task._id,
      type: "TASK_COMMENTED",
      title: "New task comment",
      message: `${req.user.name} commented on ${task.taskKey}`,
      link: "/tasks",
    });

    // Populate comment details
    const populatedComment = await populateComment(
      Comment.findById(comment._id)
    );

    return res.status(201).json({
      success: true,
      message: parentId
        ? "Reply added successfully"
        : "Comment added successfully",
      comment: populatedComment,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET COMMENTS FOR A TASK
// ==========================================

export const getTaskComments = async (req, res, next) => {
  try {
    const result = await getAccessibleTask(
      req.params.taskId,
      req.user
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied",
      });
    }

    const comments = await populateComment(
      Comment.find({
        task: result.task._id,
      }).sort({ createdAt: 1 })
    );

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE COMMENT
// ==========================================

export const updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    if (content.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 3000 characters",
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const result = await getAccessibleTask(
      comment.task,
      req.user
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or access denied",
      });
    }

    const isAuthor =
      comment.author.toString() === req.user._id.toString();

    const canModerate = canModerateComments(
      result.project,
      req.user
    );

    if (!isAuthor && !canModerate) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this comment",
      });
    }

    comment.content = content.trim();

    await comment.save();

    const updatedComment = await populateComment(
      Comment.findById(comment._id)
    );

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DELETE COMMENT
// ==========================================

export const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const result = await getAccessibleTask(
      comment.task,
      req.user
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or access denied",
      });
    }

    const isAuthor =
      comment.author.toString() === req.user._id.toString();

    const canModerate = canModerateComments(
      result.project,
      req.user
    );

    if (!isAuthor && !canModerate) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this comment",
      });
    }

    // Delete this comment and all nested replies.
    const commentsToDelete = [comment._id];
    let currentLevel = [comment._id];

    while (currentLevel.length > 0) {
      const replies = await Comment.find({
        parentComment: { $in: currentLevel },
        task: comment.task,
      }).select("_id");

      currentLevel = replies.map((reply) => reply._id);

      commentsToDelete.push(...currentLevel);
    }

    await Comment.deleteMany({
      _id: { $in: commentsToDelete },
    });

    return res.status(200).json({
      success: true,
      message: "Comment and its replies deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};