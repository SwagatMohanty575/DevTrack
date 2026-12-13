
import { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import apiRequest from "../../services/api";

const pageNames = {
  "/": "Dashboard",
  "/projects": "Projects",
  "/tasks": "Tasks",
  "/team": "Team",
  "/notifications": "Notifications",
};

export default function Topbar() {
  const location = useLocation();
  const { user } = useAuth();

  const [unreadCount, setUnreadCount] = useState(0);

  const title = pageNames[location.pathname] || "Project Details";

  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await apiRequest(
          "/notifications/unread-count"
        );

        if (isMounted) {
          setUnreadCount(response.unreadCount || 0);
        }
      } catch (error) {
        console.error(
          "Unable to fetch notification count:",
          error.message
        );
      }
    };

    fetchUnreadCount();

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header className="topbar">
      <div>
        <h2>{title}</h2>
        <p>Welcome back, {user?.name?.split(" ")[0] || "User"}!</p>
      </div>

      <div className="topbar-actions">
        <div className="search-placeholder">
          <Search size={17} />
          <span>Search DevTrack</span>
          <kbd>Ctrl K</kbd>
        </div>

        <Link
          to="/notifications"
          className="icon-button notification-button"
          aria-label={`Notifications: ${unreadCount} unread`}
        >
          <Bell size={20} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="topbar-avatar" title={user?.name || "User"}>
          {initials}
        </div>
      </div>
    </header>
  );
}
