// =============================================
// صفحة إنشاء حساب جديد (مع التحقق من المدخلات)
// =============================================
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { isValidEmail } from "../utils/validation";
import "./Auth.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // تحديث أي خانة حسب اسمها (name)
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // التحقق من المدخلات: ترجع كائن فيه الأخطاء (إذا فاضي = كل شيء صحيح)
  function validate() {
    const newErrors = {};
    if (form.name.trim().length < 3) newErrors.name = "الاسم لازم يكون 3 أحرف على الأقل.";
    if (!isValidEmail(form.email.trim())) newErrors.email = "اكتب بريد إلكتروني صحيح، مثل: ali@gmail.com";
    if (form.password.length < 6) newErrors.password = "كلمة المرور لازم تكون 6 أحرف على الأقل.";
    if (form.confirm === "") newErrors.confirm = "أعد كتابة كلمة المرور للتأكيد.";
    else if (form.confirm !== form.password) newErrors.confirm = "كلمتا المرور غير متطابقتين.";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault(); // نمنع إعادة تحميل الصفحة

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim().toLowerCase(), form.password);
      navigate("/dashboard");
    } catch (err) {
      setErrors({ general: err.message });
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>إنشاء حساب جديد</h1>
        <p className="page-subtitle">سجّل وابدأ تتبع مصاريفك اليوم.</p>

        {errors.general && <div className="alert alert-error" role="alert">{errors.general}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="الاسم" name="name" value={form.name} onChange={handleChange}
            error={errors.name} autoComplete="name" />
          <FormField label="البريد الإلكتروني" name="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email" />
          <FormField label="كلمة المرور" name="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="new-password" />
          <FormField label="تأكيد كلمة المرور" name="confirm" type="password" value={form.confirm}
            onChange={handleChange} error={errors.confirm} autoComplete="new-password" />

          <button type="submit" className="btn btn-full" disabled={loading}>
            {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
          </button>
        </form>

        <p className="auth-switch">
          عندك حساب؟ <Link to="/login">سجّل دخولك</Link>
        </p>
      </div>
    </div>
  );
}
