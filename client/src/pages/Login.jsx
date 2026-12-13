
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Code2, Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Developer");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (isRegistering) {
        if (password.length < 8) {
          throw new Error("Password must contain at least 8 characters.");
        }

        await register(name, email, password, role);
      } else {
        await login(email, password);
      }

      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsRegistering((previous) => !previous);
    setError("");
    setSuccess("");
    setName("");
    setEmail("");
    setPassword("");
    setRole("Developer");
    setShowPassword(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <Code2 size={28} />
          </div>
          <h1>DevTrack</h1>
          <p>Developer Project & Issue Management</p>
        </div>

        <div className="auth-heading">
          <h2>
            {isRegistering ? "Create your account" : "Welcome back"}
          </h2>
          <p>
            {isRegistering
              ? "Join DevTrack and start managing your work."
              : "Sign in to continue to your workspace."}
          </p>
        </div>

        {error && (
          <div className="auth-message auth-error">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-message auth-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegistering && (
            <div className="auth-field">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={60}
                autoComplete="name"
                required
              />
            </div>
          )}

          {isRegistering && (
            <div className="auth-field">
              <label htmlFor="register-role">Register as</label>

              <select
                id="register-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                required
              >
                <option value="Developer">Developer</option>
                <option value="Project Manager">Project Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder={
                  isRegistering
                    ? "Create a password (minimum 8 characters)"
                    : "Enter your password"
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={isRegistering ? 8 : undefined}
                autoComplete={
                  isRegistering ? "new-password" : "current-password"
                }
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="auth-spinner" />
                Please wait...
              </>
            ) : isRegistering ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="auth-switch">
          {isRegistering
            ? "Already have an account?"
            : "Don't have an account?"}

          <button type="button" onClick={switchMode}>
            {isRegistering ? "Sign In" : "Create Account"}
          </button>
        </div>

        <div className="auth-footer">
          DevTrack · Built for collaborative development
        </div>
      </div>
    </div>
  );
}
