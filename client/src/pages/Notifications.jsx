
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Check,
} from "lucide-react";

import apiRequest from "../services/api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationResponse, countResponse] = await Promise.all([
        apiRequest("/notifications"),
        apiRequest("/notifications/unread-count"),
      ]);

      setNotifications(notificationResponse.notifications || []);
      setUnreadCount(countResponse.unreadCount || 0);
    } catch (err) {
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      setUpdating(true);
      setError("");

      await apiRequest("/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message || "Unable to mark notifications as read.");
    } finally {
      setUpdating(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      setError("");

      await apiRequest(`/notifications/${notificationId}/read`, {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(err.message || "Unable to update notification.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="page-loading">
        <RefreshCw size={22} className="loading-icon" />
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Notifications</h1>
          <p>Stay up to date with your workspace.</p>
          <p>
            {unreadCount} unread notification
            {unreadCount === 1 ? "" : "s"}
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={markAllRead}
          disabled={updating || unreadCount === 0}
        >
          <CheckCheck size={17} />
          {updating ? "Updating..." : "Mark all as read"}
        </button>
      </div>

      {error && (
        <div className="login-error">
          {error}
          <button onClick={fetchNotifications}>Retry</button>
        </div>
      )}

      <div className="panel notification-list">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={42} />
            <h3>No notifications yet</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              className={`notification-item ${item.isRead ? "read" : ""}`}
              key={item._id}
            >
              <div className="notification-icon">
                <Bell size={19} />
              </div>

              <div className="notification-content">
                <strong>{item.title}</strong>
                <p>{item.message}</p>

                <span>{formatDate(item.createdAt)}</span>

                {item.project?.name && (
                  <span>Project: {item.project.name}</span>
                )}

                {item.task?.taskKey && (
                  <span>Task: {item.task.taskKey}</span>
                )}
              </div>

              {!item.isRead && (
                <button
                  className="secondary-button"
                  onClick={() => markAsRead(item._id)}
                  title="Mark as read"
                >
                  <Check size={16} />
                </button>
              )}

              {!item.isRead && <div className="unread-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
