// =============================================
// ProtectedRoute: يحمي الصفحات الخاصة
// إذا المستخدم مو مسجّل دخول => نحوّله لصفحة الدخول
// ونحفظ الصفحة اللي كان يبيها عشان نرجّعه لها بعد الدخول
// =============================================
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
