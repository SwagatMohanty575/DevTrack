import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  actor = null,
  project,
  task = null,
  type,
  title,
  message,
  link = null,
}) => {
  try {
    if (!recipient || !project || !type || !title || !message) {
      return null;
    }

    // Do not notify a user about their own action.
    if (
      actor &&
      recipient.toString() === actor.toString()
    ) {
      return null;
    }

    const notification = await Notification.create({
      recipient,
      actor,
      project,
      task,
      type,
      title,
      message,
      link,
    });

    return notification;
  } catch (error) {
    // Notification failure should not interrupt the main operation.
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

// Create notifications for multiple users.
const createNotificationsForUsers = async ({
  recipients = [],
  actor = null,
  project,
  task = null,
  type,
  title,
  message,
  link = null,
}) => {
  const uniqueRecipients = [
    ...new Set(
      recipients
        .filter(Boolean)
        .map((recipient) => recipient.toString())
    ),
  ];

  const results = await Promise.all(
    uniqueRecipients.map((recipient) =>
      createNotification({
        recipient,
        actor,
        project,
        task,
        type,
        title,
        message,
        link,
      })
    )
  );

  return results.filter(Boolean);
};

export {
  createNotification,
  createNotificationsForUsers,
};