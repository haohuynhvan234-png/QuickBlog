import { Navigate, Outlet } from "react-router-dom";

const AdminRoute = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); // 'admin' hoặc 'user'

  if (!token) return <Navigate to="/login" replace />;
  // Kiểm tra nếu người dùng có vai trò là user, chuyển hướng về trang home
  if (role === "user") return <Navigate to="/home" replace />;

  return <Outlet />;
};

export default AdminRoute;
