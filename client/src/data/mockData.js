
export const initialProjects = [
  {
    id: "PRJ-001",
    name: "DevTrack Platform",
    description: "Building the developer project management platform.",
    status: "In Progress",
    progress: 65,
    members: 4,
    dueDate: "2027-01-15",
    color: "#6366f1",
  },
  {
    id: "PRJ-002",
    name: "Website Redesign",
    description: "Redesigning the company website and user experience.",
    status: "In Progress",
    progress: 40,
    members: 3,
    dueDate: "2027-01-25",
    color: "#0d9488",
  },
  {
    id: "PRJ-003",
    name: "Mobile Application",
    description: "Developing a cross-platform mobile application.",
    status: "Planning",
    progress: 15,
    members: 5,
    dueDate: "2027-02-10",
    color: "#d97706",
  },
];

export const initialTasks = [
  {
    id: "TSK-101",
    title: "Design dashboard interface",
    project: "DevTrack Platform",
    assignee: "Alex Morgan",
    priority: "High",
    status: "In Progress",
    dueDate: "2027-01-05",
  },
  {
    id: "TSK-102",
    title: "Implement user authentication",
    project: "DevTrack Platform",
    assignee: "Sarah Chen",
    priority: "High",
    status: "To Do",
    dueDate: "2027-01-08",
  },
  {
    id: "TSK-103",
    title: "Create project management APIs",
    project: "DevTrack Platform",
    assignee: "John Smith",
    priority: "Medium",
    status: "In Review",
    dueDate: "2027-01-10",
  },
  {
    id: "TSK-104",
    title: "Fix navigation responsiveness",
    project: "Website Redesign",
    assignee: "Alex Morgan",
    priority: "Low",
    status: "Done",
    dueDate: "2026-12-10",
  },
  {
    id: "TSK-105",
    title: "Prepare mobile wireframes",
    project: "Mobile Application",
    assignee: "Sarah Chen",
    priority: "Medium",
    status: "To Do",
    dueDate: "2027-01-18",
  },
];

export const initialTeam = [
  { id: 1, name: "Alex Morgan", email: "alex@devtrack.com", role: "Admin", initials: "AM" },
  { id: 2, name: "Sarah Chen", email: "sarah@devtrack.com", role: "Project Manager", initials: "SC" },
  { id: 3, name: "John Smith", email: "john@devtrack.com", role: "Developer", initials: "JS" },
  { id: 4, name: "Emily Davis", email: "emily@devtrack.com", role: "Developer", initials: "ED" },
];

export const initialNotifications = [
  {
    id: 1,
    title: "New task assigned",
    description: "You have been assigned a new task: Design dashboard interface.",
    time: "10 minutes ago",
    read: false,
  },
  {
    id: 2,
    title: "Task moved to review",
    description: "Create project management APIs is now in review.",
    time: "2 hours ago",
    read: false,
  },
  {
    id: 3,
    title: "Project deadline approaching",
    description: "DevTrack Platform is approaching its deadline.",
    time: "Yesterday",
    read: true,
  },
];
