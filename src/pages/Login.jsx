// =============================================
// صفحة تسجيل الدخول
// =============================================
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { isValidEmail } from "../utils/validation";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // إذا جاء من صفحة محمية، نرجّعه لها بعد الدخول
  const from = location.state?.from;

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const newErrors = {};
    if (!isValidEmail(form.email.trim())) newErrors.email = "اكتب بريد إلكتروني صحيح.";
    if (form.password === "") newErrors.password = "اكتب كلمة المرور.";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      await login(form.email.trim().toLowerCase(), form.password);
      navigate(from || "/dashboard");
    } catch (err) {
      setErrors({ general: err.message });
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>تسجيل الدخول</h1>
        <p className="page-subtitle">أهلاً بك من جديد</p>

        {from && !errors.general && (
          <div className="alert alert-info">سجّل دخولك أولاً عشان تقدر تفتح هذه الصفحة.</div>
        )}
        {errors.general && <div className="alert alert-error" role="alert">{errors.general}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="البريد الإلكتروني" name="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email" />
          <FormField label="كلمة المرور" name="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="current-password" />

          <button type="submit" className="btn btn-full" disabled={loading}>
            {loading ? "جاري الدخول..." : "دخول"}
          </button>
        </form>

        <p className="auth-switch">
          ما عندك حساب؟ <Link to="/register">أنشئ حساب جديد</Link>
        </p>
      </div>
    </div>
  );
}
