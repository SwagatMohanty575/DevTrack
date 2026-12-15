import { useEffect, useState } from "react";
import {
  Plus,
  FolderKanban,
  CalendarDays,
  Users,
  RefreshCw,
  X,
  FileText,
} from "lucide-react";

import StatusBadge from "../components/common/StatusBadge";
import { useAuth } from "../context/AuthContext";
import apiRequest from "../services/api";

const initialForm = {
  name: "",
  description: "",
  startDate: "",
  dueDate: "",
};

export default function Projects() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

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

  const openModal = () => {
    setForm(initialForm);
    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (creating) return;

    setModalOpen(false);
    setModalError("");
    setForm(initialForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const createProject = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setModalError("Please enter a project name.");
      return;
    }

    if (
      form.startDate &&
      form.dueDate &&
      form.dueDate < form.startDate
    ) {
      setModalError("Due date cannot be earlier than the start date.");
      return;
    }

    const projectData = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: "Planning",
      startDate: form.startDate || null,
      dueDate: form.dueDate || null,
    };

    try {
      setCreating(true);
      setModalError("");

      const response = await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(projectData),
      });

      setProjects((previous) => [
        response.project,
        ...previous,
      ]);

      setModalOpen(false);
      setForm(initialForm);
    } catch (err) {
      setModalError(err.message || "Unable to create project.");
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
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Projects</h1>
          <p>Manage and track your development projects.</p>
        </div>

        {canCreateProject && (
          <button
            className="primary-button"
            onClick={openModal}
          >
            <Plus size={18} />
            New Project
          </button>
        )}
      </div>

      {error && (
        <div className="project-error">
          <span>{error}</span>
          <button onClick={fetchProjects}>Retry</button>
        </div>
      )}

      <div className="projects-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <FolderKanban size={21} />
          </div>
          <div>
            <h3>{projects.length}</h3>
            <p>Total Projects</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon active-icon">
            <FolderKanban size={21} />
          </div>
          <div>
            <h3>
              {projects.filter(
                (project) => project.status === "Active"
              ).length}
            </h3>
            <p>Active Projects</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon completed-icon">
            <FolderKanban size={21} />
          </div>
          <div>
            <h3>
              {projects.filter(
                (project) => project.status === "Completed"
              ).length}
            </h3>
            <p>Completed Projects</p>
          </div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state projects-empty">
          <FolderKanban size={42} />
          <h3>No projects yet</h3>
          <p>
            Projects you create or join will appear here.
          </p>

          {canCreateProject && (
            <button
              className="primary-button"
              onClick={openModal}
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
                  <span>Due: {formatDate(project.dueDate)}</span>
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
                  Created by {project.createdBy?.name || "Unknown"}
                </span>

                <span>{formatDate(project.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="project-modal-header">
              <div>
                <div className="project-modal-icon">
                  <FolderKanban size={21} />
                </div>
                <h2 id="project-modal-title">Create New Project</h2>
                <p>
                  Add the details below to create your project.
                </p>
              </div>

              <button
                className="project-modal-close"
                type="button"
                onClick={closeModal}
                disabled={creating}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createProject}>
              <div className="project-form-field">
                <label htmlFor="project-name">
                  Project Name <span>*</span>
                </label>

                <input
                  id="project-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Website Redesign"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  autoFocus
                />
              </div>

              <div className="project-form-field">
                <label htmlFor="project-description">
                  Description
                </label>

                <div className="project-textarea-wrapper">
                  <FileText size={17} />
                  <textarea
                    id="project-description"
                    name="description"
                    placeholder="Describe the purpose and goals of this project..."
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                  />
                </div>
              </div>

              <div className="project-form-dates">
                <div className="project-form-field">
                  <label htmlFor="project-start-date">
                    Start Date
                  </label>
                  <input
                    id="project-start-date"
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="project-form-field">
                  <label htmlFor="project-due-date">
                    Due Date
                  </label>
                  <input
                    id="project-due-date"
                    name="dueDate"
                    type="date"
                    min={form.startDate || undefined}
                    value={form.dueDate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {modalError && (
                <div className="project-modal-error" role="alert">
                  {modalError}
                </div>
              )}

              <div className="project-modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={creating}
                >
                  <Plus size={17} />
                  {creating ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}