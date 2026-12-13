import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "PROJECT_CREATED",
        "PROJECT_UPDATED",
        "PROJECT_ARCHIVED",
        "MEMBER_ADDED",
        "MEMBER_REMOVED",

        "TASK_CREATED",
        "TASK_UPDATED",
        "TASK_ASSIGNED",
        "TASK_STATUS_CHANGED",
        "TASK_PRIORITY_CHANGED",
        "TASK_DELETED",

        "COMMENT_CREATED",
        "COMMENT_UPDATED",
        "COMMENT_DELETED",
      ],
    },

    resourceType: {
      type: String,
      required: true,
      enum: ["Project", "Task", "Comment"],
    },

    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    changes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Efficient project activity timeline queries.
activityLogSchema.index({ project: 1, createdAt: -1 });

// Efficient resource-specific activity queries.
activityLogSchema.index({
  resourceType: 1,
  resourceId: 1,
  createdAt: -1,
});

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;