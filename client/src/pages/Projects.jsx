
import { useEffect, useState } from "react";
import {
  Plus,
  FolderKanban,
  CalendarDays,
  Users,
  RefreshCw,
} from "lucide-react";

import StatusBadge from "../components/common/StatusBadge";
import { useAuth } from "../context/AuthContext";
import apiRequest from "../services/api";

export default function Projects() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const canCreateProject =
    user?.role === "Admin" || user?.role === "Project Manager";

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/projects");

      setProjects(response.projects || []);
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const createProject = async () => {
    const name = prompt("Enter project name:");

    if (!name?.trim()) return;

    const description =
      prompt("Enter project description:") || "";

    const startDate =
      prompt("Enter start date (YYYY-MM-DD), or leave blank:") || "";

    const dueDate =
      prompt("Enter due date (YYYY-MM-DD), or leave blank:") || "";

    const projectData = {
      name: name.trim(),
      description: description.trim(),
      status: "Planning",
      startDate: startDate || null,
      dueDate: dueDate || null,
    };

    try {
      setCreating(true);
      setError("");

      const response = await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(projectData),
      });

      setProjects((previousProjects) => [
        response.project,
        ...previousProjects,
      ]);
    } catch (err) {
      setError(err.message || "Unable to create project.");
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="page-loading">
        <RefreshCw size={22} className="loading-icon" />
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Manage and track your development projects.</p>
        </div>

        {canCreateProject && (
          <button
            className="primary-button"
            onClick={createProject}
            disabled={creating}
          >
            <Plus size={18} />
            {creating ? "Creating..." : "New Project"}
          </button>
        )}
      </div>

      {error && (
        <div className="login-error">
          {error}
          <button onClick={fetchProjects}>
            Retry
          </button>
        </div>
      )}

      <div className="projects-summary">
        <div className="summary-card">
          <FolderKanban size={22} />
          <div>
            <h3>{projects.length}</h3>
            <p>Total Projects</p>
          </div>
        </div>

        <div className="summary-card">
          <div>
            <h3>
              {projects.filter((project) => project.status === "Active").length}
            </h3>
            <p>Active Projects</p>
          </div>
        </div>

        <div className="summary-card">
          <div>
            <h3>
              {projects.filter((project) => project.status === "Completed").length}
            </h3>
            <p>Completed Projects</p>
          </div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <FolderKanban size={42} />
          <h3>No projects yet</h3>
          <p>
            Projects you create or join will appear here.
          </p>

          {canCreateProject && (
            <button
              className="primary-button"
              onClick={createProject}
              disabled={creating}
            >
              <Plus size={18} />
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div className="project-card" key={project._id}>
              <div className="project-card-header">
                <div className="project-icon">
                  <FolderKanban size={22} />
                </div>

                <StatusBadge status={project.status} />
              </div>

              <h3>{project.name}</h3>

              <p className="project-description">
                {project.description || "No description provided."}
              </p>

              <div className="project-meta">
                <div>
                  <CalendarDays size={16} />
                  <span>
                    Due: {formatDate(project.dueDate)}
                  </span>
                </div>

                <div>
                  <Users size={16} />
                  <span>
                    {(project.members || []).length} members
                  </span>
                </div>
              </div>

              <div className="project-card-footer">
                <span>
                  Created by{" "}
                  {project.createdBy?.name || "Unknown"}
                </span>

                <span>
                  {formatDate(project.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
