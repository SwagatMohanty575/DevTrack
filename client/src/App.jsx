
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Team from "./pages/Team";
import Notifications from "./pages/Notifications";

// ==========================================
// PROTECTED APPLICATION LAYOUT
// ==========================================

function ProtectedLayout() {
  const { user, loading } = useAuth();

  // Wait until authentication restoration is complete
  if (loading) {
    return <div className="loading-screen">Loading DevTrack...</div>;
  }

  // Redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-area">
        <Topbar />
        <Outlet />
      </main>
    </div>
  );
}

// ==========================================
// APPLICATION ROUTES
// ==========================================

function AppRoutes() {
  const { user, loading } = useAuth();

  // Prevent premature redirects during session restoration
  if (loading) {
    return <div className="loading-screen">Loading DevTrack...</div>;
  }

  return (
    <Routes>
      {/* Login Route */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      {/* Protected Routes */}
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/team" element={<Team />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ==========================================
// MAIN APP
// ==========================================

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
