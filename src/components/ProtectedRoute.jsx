import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) {
    if (role === "teacher") return <Navigate to="/teacher-login" replace />;
    if (role === "student") return <Navigate to="/student-login" replace />;
    if (role === "admin") return <Navigate to="/admin-login" replace />;
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) {
    if (user.role === "teacher") return <Navigate to="/teacher-dashboard" replace />;
    if (user.role === "student") return <Navigate to="/student-dashboard" replace />;
    if (user.role === "admin") return <Navigate to="/admin-dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
