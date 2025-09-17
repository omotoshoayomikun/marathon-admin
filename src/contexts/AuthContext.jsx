// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { login as loginService } from "../services/authService";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * AuthProvider
 * - Stores user object and isAuthenticated flag
 * - Persists user details in localStorage if remember was checked
 *
 * IMPORTANT:
 * - Backend sets httpOnly cookie on login; that cookie is not directly accessible in JS.
 * - This context stores the user details the server returns (res.data.details).
 */
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("admin_user") || sessionStorage.getItem("admin_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const stored = localStorage.getItem("admin_isAdmin") || sessionStorage.getItem("admin_isAdmin");
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const [loading, setLoading] = useState(false);

  // login: calls authService.login, stores user details and returns result
  const login = async ({ email, password, remember = false }) => {
    setLoading(true);
    try {
      const res = await loginService({ email, password });
      // Expected res.data: { success: true, details: {...}, isAdmin }
      if (!res || !res.success) {
        throw new Error(res?.message || "Login failed");
      }

      const userDetails = res.details || null;
      setUser(userDetails);
      setIsAdmin(Boolean(res.isAdmin));

      // persist user details
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem("admin_user", JSON.stringify(userDetails));
      storage.setItem("admin_isAdmin", JSON.stringify(Boolean(res.isAdmin)));

      return { success: true, details: userDetails, isAdmin: res.isAdmin };
    } catch (err) {
      // remove any stale storage
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      sessionStorage.removeItem("admin_isAdmin");
      localStorage.removeItem("admin_isAdmin");

      // bubble up error
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // logout: clear client-side state (cookie is httpOnly so server must clear cookie in backend if you want immediate server logout)
  const logout = (redirect = "/admin/signin") => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem("admin_user");
    sessionStorage.removeItem("admin_user");
    localStorage.removeItem("admin_isAdmin");
    sessionStorage.removeItem("admin_isAdmin");
    // optional: call backend logout route if provided (not present in backend code you shared)
    navigate(redirect);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin,
    loading,
    login,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
