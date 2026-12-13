// =============================================
// صفحة حسابي: عرض بيانات الحساب + تعديل الاسم والميزانية + تسجيل الخروج
// =============================================
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../hooks/useExpenses";
import FormField from "../components/FormField";
import CategoryLimitsForm from "../components/CategoryLimitsForm";
import "./Profile.css";

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const { expenses } = useExpenses();
  const navigate = useNavigate();
  const location = useLocation();

  // رابط مثل /profile#category-limits: ننزل مباشرة لقسم حدود التصنيفات
  // (React Router ما ينزل للـ # تلقائياً)
  useEffect(() => {
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  const [name, setName] = useState(user.name);
  const [budget, setBudget] = useState(user.budget ? String(user.budget) : "");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (name.trim().length < 3) newErrors.name = "الاسم لازم يكون 3 أحرف على الأقل.";
    if (budget !== "" && (isNaN(Number(budget)) || Number(budget) < 0)) {
      newErrors.budget = "الميزانية لازم تكون رقم (صفر أو أكثر).";
    }
    setErrors(newErrors);
    setMessage("");
    if (Object.keys(newErrors).length > 0) return;

    updateProfile({ name: name.trim(), budget: Number(budget) || 0 });
    setMessage("تم حفظ التغييرات");
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  // تاريخ إنشاء الحساب (أول 10 أحرف = YYYY-MM-DD)
  const joinDate = user.createdAt.slice(0, 10);

  return (
    <div className="profile-page">
      <h1>حسابي</h1>
      <p className="page-subtitle">بيانات حسابك وإعداداتك.</p>

      <div className="profile-grid">
        {/* معلومات الحساب */}
        <div className="card profile-info">
          <div className="avatar" aria-hidden="true">{user.name.charAt(0)}</div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <ul>
            <li>عضو منذ: {joinDate}</li>
            <li>عدد المصاريف: {expenses.length}</li>
          </ul>
          <button className="btn btn-danger btn-full" onClick={handleLogout}>
            تسجيل الخروج
          </button>
        </div>

        {/* تعديل البيانات وحدود التصنيفات */}
        <div className="profile-sections">
          <div className="card">
            <h2>تعديل البيانات</h2>

            {message && <div className="alert alert-success" role="status">{message}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <FormField label="الاسم" name="name" value={name}
                onChange={(e) => setName(e.target.value)} error={errors.name} />
              <FormField label="الميزانية الشهرية (ريال)" name="budget" type="number" min="0"
                value={budget} onChange={(e) => setBudget(e.target.value)} error={errors.budget}
                placeholder="مثلاً: 1500" />
              <button type="submit" className="btn">حفظ التغييرات</button>
            </form>
          </div>

          <div className="card" id="category-limits">
            <h2>حدود المصاريف لكل تصنيف</h2>
            <CategoryLimitsForm />
          </div>
        </div>
      </div>
    </div>
  );
}
