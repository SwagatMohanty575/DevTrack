
import { useEffect, useState } from "react";
import {
  FolderKanban,
  CheckSquare,
  Clock,
  Users,
} from "lucide-react";

import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import apiRequest from "../services/api";

const initialDashboard = {
  projects: {
    total: 0,
    planning: 0,
    active: 0,
    onHold: 0,
    completed: 0,
  },
  tasks: {
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    unassigned: 0,
    completionRate: 0,
  },
  taskDistribution: {},
  priorityDistribution: {},
  teamWorkload: [],
};

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [dashboardResponse, projectResponse, taskResponse] =
          await Promise.all([
            apiRequest("/dashboard"),
            apiRequest("/projects"),
            apiRequest("/tasks?limit=5&sortBy=createdAt&order=desc"),
          ]);

        setDashboard(
          dashboardResponse.dashboard || initialDashboard
        );

        setProjects(projectResponse.projects || []);

        setTasks(taskResponse.tasks || []);
      } catch (err) {
        setError(err.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <h1>Overview</h1>
        <p className="login-error" role="alert">{error}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  const projectStats = dashboard.projects || initialDashboard.projects;
  const taskStats = dashboard.tasks || initialDashboard.tasks;

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Overview</h1>
          <p>Here's what's happening across your workspace.</p>
        </div>
      </div>

      {/* Dashboard Statistics */}
      <div className="stats-grid">
        <StatCard
          title="Total Projects"
          value={projectStats.total}
          subtitle="Projects in workspace"
          icon={FolderKanban}
          color="#ede9fe"
        />

        <StatCard
          title="Total Tasks"
          value={taskStats.total}
          subtitle="Tasks across projects"
          icon={CheckSquare}
          color="#dbeafe"
        />

        <StatCard
          title="Completed Tasks"
          value={taskStats.completed}
          subtitle={`${taskStats.completionRate}% completion rate`}
          icon={Clock}
          color="#d1fae5"
        />

        <StatCard
          title="Pending Tasks"
          value={taskStats.pending}
          subtitle={`${taskStats.overdue} overdue`}
          icon={Users}
          color="#ffedd5"
        />
      </div>

      {/* Recent Projects and Tasks */}
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Projects</h3>
              <p>Your active project list</p>
            </div>
          </div>

          <div className="project-list">
            {projects.length === 0 ? (
              <p>No projects available.</p>
            ) : (
              projects.slice(0, 5).map((project) => (
                <div className="project-row" key={project._id}>
                  <div
                    className="project-color"
                    style={{ background: "#8b5cf6" }}
                  />

                  <div className="project-row-info">
                    <strong>{project.name}</strong>
                    <span>
                      {(project.members || []).length} members
                    </span>
                  </div>

                  <StatusBadge status={project.status} />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Tasks</h3>
              <p>Latest task updates</p>
            </div>
          </div>

          <div className="task-list">
            {tasks.length === 0 ? (
              <p>No tasks available.</p>
            ) : (
              tasks.map((task) => (
                <div className="task-row" key={task._id}>
                  <div className="task-row-info">
                    <strong>{task.title}</strong>
                    <span>
                      {task.taskKey} ·{" "}
                      {task.assignee?.name || "Unassigned"}
                    </span>
                  </div>

                  <StatusBadge status={task.status} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Team Workload */}
      <section className="panel" style={{ marginTop: "24px" }}>
        <div className="panel-heading">
          <div>
            <h3>Team Workload</h3>
            <p>Task distribution across developers</p>
          </div>
        </div>

        {dashboard.teamWorkload?.length ? (
          <div className="task-list">
            {dashboard.teamWorkload.map((member) => (
              <div
                className="task-row"
                key={member.developerId}
              >
                <div className="task-row-info">
                  <strong>{member.developerName}</strong>
                  <span>
                    {member.totalTasks} total ·{" "}
                    {member.completedTasks} completed ·{" "}
                    {member.overdueTasks} overdue
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No team workload data available.</p>
        )}
      </section>
    </div>
  );
}
