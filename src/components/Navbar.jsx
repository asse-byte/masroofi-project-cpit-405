// =============================================
// Navbar: الشريط العلوي (يتغير حسب حالة تسجيل الدخول)
// =============================================
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">مصروفي</Link>

        <nav className="nav-links" aria-label="القائمة الرئيسية">
          {user ? (
            <>
              <NavLink to="/dashboard">مصاريفي</NavLink>
              <NavLink to="/add">إضافة مصروف</NavLink>
              <NavLink to="/report">التقرير</NavLink>
              <NavLink to="/converter">تحويل العملات</NavLink>
              <NavLink to="/profile">حسابي</NavLink>
              <button className="btn btn-small btn-light" onClick={handleLogout}>
                خروج
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">دخول</NavLink>
              <NavLink to="/register" className="btn btn-small btn-light">حساب جديد</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
