
import { createContext, useContext, useEffect, useState } from "react";
import apiRequest from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("devtrack_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest("/auth/me");
        setUser(response.user);
      } catch (error) {
        console.error("Session restoration failed:", error.message);
        localStorage.removeItem("devtrack_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!response.token || !response.user) {
      throw new Error("Invalid login response from server.");
    }

    localStorage.setItem("devtrack_token", response.token);
    setUser(response.user);

    return response.user;
  };

  const register = async (name, email, password, role) => {
  await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    }),
  });

  return await login(email.trim().toLowerCase(), password);
};

  const logout = () => {
    localStorage.removeItem("devtrack_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
