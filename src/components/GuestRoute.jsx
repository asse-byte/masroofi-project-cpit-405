// =============================================
// GuestRoute: عكس ProtectedRoute
// صفحات الدخول والتسجيل للزوار فقط
// إذا المستخدم مسجّل دخول أصلاً => نحوّله لصفحة مصاريفه
// =============================================
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user) {
    const goTo = location.state?.from || "/dashboard";
    return <Navigate to={goTo} replace />;
  }

  return children;
}
