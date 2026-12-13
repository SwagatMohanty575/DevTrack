import ActivityLog from "../models/ActivityLog.js";

const recordActivity = async ({
  actor,
  project,
  action,
  resourceType,
  resourceId,
  description,
  changes = {},
  metadata = {},
}) => {
  try {
    const activity = await ActivityLog.create({
      actor,
      project,
      action,
      resourceType,
      resourceId,
      description,
      changes,
      metadata,
    });

    return activity;
  } catch (error) {
    // Activity logging should not interrupt the main operation.
    console.error("Activity logging failed:", error.message);
    return null;
  }
};

export default recordActivity;