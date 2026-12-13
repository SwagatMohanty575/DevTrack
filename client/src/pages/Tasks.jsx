
import { useEffect, useState } from "react";
import { Search, Plus, RefreshCw } from "lucide-react";

import StatusBadge from "../components/common/StatusBadge";
import apiRequest from "../services/api";
import { useAuth } from "../context/AuthContext";

const STATUSES = [
  "Backlog",
  "To Do",
  "In Progress",
  "In Review",
  "Done",
];

export default function Tasks() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updatingTask, setUpdatingTask] = useState(null);
  const [error, setError] = useState("");

  const canCreateTask =
    user?.role === "Admin" || user?.role === "Project Manager";

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskResponse, projectResponse] = await Promise.all([
        apiRequest("/tasks?limit=100&sortBy=createdAt&order=desc"),
        apiRequest("/projects"),
      ]);

      setTasks(taskResponse.tasks || []);
      setProjects(projectResponse.projects || []);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createTask = async () => {
    if (projects.length === 0) {
      setError("Create or join a project before creating a task.");
      return;
    }

    const projectOptions = projects
      .map((project, index) => `${index + 1}. ${project.name}`)
      .join("\n");

    const projectChoice = prompt(
      `Select a project by entering its number:\n\n${projectOptions}`
    );

    if (projectChoice === null) return;

    const projectIndex = Number(projectChoice) - 1;
    const selectedProject = projects[projectIndex];

    if (!selectedProject) {
      setError("Invalid project selection.");
      return;
    }

    const title = prompt("Enter task title:");

    if (!title?.trim()) return;

    const description =
      prompt("Enter task description (optional):") || "";

    const typeInput = prompt(
      "Enter task type:\n1. Feature\n2. Bug\n3. Improvement",
      "1"
    );

    if (typeInput === null) return;

    const taskTypes = {
      "1": "Feature",
      "2": "Bug",
      "3": "Improvement",
    };

    const type = taskTypes[typeInput];

    if (!type) {
      setError("Invalid task type selection.");
      return;
    }

    const priorityInput = prompt(
      "Enter priority:\n1. Low\n2. Medium\n3. High\n4. Critical",
      "2"
    );

    if (priorityInput === null) return;

    const priorities = {
      "1": "Low",
      "2": "Medium",
      "3": "High",
      "4": "Critical",
    };

    const priority = priorities[priorityInput];

    if (!priority) {
      setError("Invalid priority selection.");
      return;
    }

    const dueDate =
      prompt("Enter due date (YYYY-MM-DD), or leave blank:") || "";

    let assignee = "";

    const members = selectedProject.members || [];

    if (members.length > 0) {
      const memberOptions = members
        .map((member, index) => `${index + 1}. ${member.name} (${member.email})`)
        .join("\n");

      const memberChoice = prompt(
        `Assign this task to a developer, or leave blank for unassigned:\n\n${memberOptions}`
      );

      if (memberChoice === null) return;

      if (memberChoice.trim()) {
        const memberIndex = Number(memberChoice) - 1;
        const selectedMember = members[memberIndex];

        if (!selectedMember) {
          setError("Invalid developer selection.");
          return;
        }

        assignee = selectedMember._id;
      }
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      projectId: selectedProject._id,
      type,
      priority,
      assignee: assignee || null,
      dueDate: dueDate || null,
    };

    try {
      setCreating(true);
      setError("");

      const response = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(taskData),
      });

      setTasks((previousTasks) => [
        response.task,
        ...previousTasks,
      ]);
    } catch (err) {
      setError(err.message || "Unable to create task.");
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (taskId, newStatus) => {
    const previousTasks = tasks;

    try {
      setUpdatingTask(taskId);
      setError("");

      const response = await apiRequest(`/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task._id === taskId ? response.task : task
        )
      );
    } catch (err) {
      setTasks(previousTasks);
      setError(err.message || "Unable to update task status.");
    } finally {
      setUpdatingTask(null);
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

  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(searchText) ||
      task.taskKey?.toLowerCase().includes(searchText) ||
      task.project?.name?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="page-loading">
        <RefreshCw size={22} className="loading-icon" />
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Tasks</h1>
          <p>Track, assign and manage your work.</p>
        </div>

        {canCreateTask && (
          <button
            className="primary-button"
            onClick={createTask}
            disabled={creating}
          >
            <Plus size={18} />
            {creating ? "Creating..." : "New Task"}
          </button>
        )}
      </div>

      {error && (
        <div className="login-error">
          {error}
          <button onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="search-input">
          <Search size={18} />

          <input
            placeholder="Search tasks, IDs or projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="panel table-panel">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task._id}>
                  <td>
                    <strong>{task.title}</strong>
                    <span className="table-subtitle">
                      {task.taskKey}
                    </span>
                  </td>

                  <td>{task.project?.name || "Unknown project"}</td>

                  <td>{task.assignee?.name || "Unassigned"}</td>

                  <td>
                    <span
                      className={`priority ${(task.priority || "medium").toLowerCase()}`}
                    >
                      {task.priority || "Medium"}
                    </span>
                  </td>

                  <td>
                    <select
                      className="status-select"
                      value={task.status}
                      disabled={updatingTask === task._id}
                      onChange={(event) =>
                        updateStatus(task._id, event.target.value)
                      }
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>{formatDate(task.dueDate)}</td>
                </tr>
              ))}

              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No matching tasks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
