import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  getStoredToken,
  getStoredUser,
} from "@/components/services/authService";

export function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = getStoredToken();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const location = useLocation();
  const user = getStoredUser();

  if (!user || user.role !== "admin") {
    return <Navigate to="/home" replace state={{ from: location }} />;
  }

  return children;
}
