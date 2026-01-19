// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

/**
 * Wrap protected routes:
 * <Route path="/admin" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
 */
export default function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  // If you want to show a loader while checking session, render spinner (we are not doing a server check here)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/signin" replace />;
  }

  return children;
}
