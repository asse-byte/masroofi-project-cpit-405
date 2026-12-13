// =============================================
// صفحة إضافة مصروف + تعديل مصروف (نفس النموذج للحالتين)
// /add       => إضافة
// /edit/:id  => تعديل
// =============================================
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../hooks/useExpenses";
import { CATEGORIES, getCategory } from "../data/categories";
import { formatMoney, sumAmounts, today } from "../utils/format";
import { getCategoryLimitStatus } from "../utils/limits";
import { isPositiveNumber } from "../utils/validation";
import FormField from "../components/FormField";
import "./ExpenseForm.css";

// نموذج فاضي (التاريخ الافتراضي = اليوم)
function emptyForm() {
  return { title: "", amount: "", category: "food", date: today(), note: "" };
}

export default function ExpenseForm() {
  const { id } = useParams(); // موجود فقط في صفحة التعديل
  const navigate = useNavigate();
  const { user } = useAuth();
  const { expenses, addExpense, updateExpense } = useExpenses();

  const isEdit = Boolean(id);
  const existing = expenses.find((e) => e.id === id);

  // إذا تعديل: نعبّي النموذج ببيانات المصروف القديمة
  const [form, setForm] = useState(
    existing ? { ...existing, amount: String(existing.amount) } : emptyForm()
  );
  const [errors, setErrors] = useState({});

  // رابط تعديل لمصروف غير موجود
  if (isEdit && !existing) {
    return (
      <div className="card center">
        <p>المصروف غير موجود.</p>
        <Link to="/dashboard" className="btn">رجوع لمصاريفي</Link>
      </div>
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const newErrors = {};
    if (form.title.trim().length < 2) newErrors.title = "اكتب اسم المصروف (حرفين على الأقل).";
    if (!isPositiveNumber(form.amount)) newErrors.amount = "المبلغ لازم يكون رقم أكبر من صفر.";
    if (form.date === "") newErrors.date = "اختر التاريخ.";
    else if (form.date > today()) newErrors.date = "التاريخ ما يصير يكون في المستقبل.";
    if (form.note.length > 100) newErrors.note = "الملاحظة لازم تكون أقل من 100 حرف.";
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const data = {
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    };

    if (isEdit) {
      updateExpense(id, data);
      navigate("/dashboard", { state: { message: "تم تعديل المصروف بنجاح" } });
    } else {
      addExpense(data);
      navigate("/dashboard", { state: { message: "تمت إضافة المصروف بنجاح" } });
    }
  }

  // معاينة الحد الشهري وتأثير المصروف على حد التصنيف (لشهر التاريخ المختار)
  const targetMonth = form.date ? form.date.slice(0, 7) : today().slice(0, 7);
  const categoryLimits = user.categoryLimits || {};
  const selectedLimit = Number(categoryLimits[form.category]) || 0;
  const catLabel = getCategory(form.category).label;

  const otherExpenses = targetMonth
    ? expenses.filter(
        (e) => e.category === form.category && e.date.startsWith(targetMonth) && e.id !== id
      )
    : [];
  const currentSpent = sumAmounts(otherExpenses);
  const enteredAmount = Number(form.amount) > 0 ? Number(form.amount) : 0;
  const projected = currentSpent + enteredAmount;

  let limitNotice = null;

  if (selectedLimit > 0 && targetMonth) {
    const limitStatus = getCategoryLimitStatus(projected, selectedLimit);

    if (limitStatus.status === "exceeded") {
      limitNotice = (
        <div className="alert alert-error limit-notice" role="alert">
          <strong>تحذير:</strong> مجموع مصاريف «{catLabel}» في شهر {targetMonth} سيصبح{" "}
          {formatMoney(projected)} ويتجاوز الحد المحدد ({formatMoney(selectedLimit)}) بمقدار{" "}
          {formatMoney(Math.abs(limitStatus.remaining))}!
        </div>
      );
    } else if (limitStatus.status === "warning") {
      limitNotice = (
        <div className="alert alert-warning limit-notice" role="status">
          <strong>تنبيه:</strong> قربت من الحد! سيصل صرف «{catLabel}» إلى {limitStatus.percent}% (
          {formatMoney(projected)} من {formatMoney(selectedLimit)}).
        </div>
      );
    }
  }

  const remainingBeforeEntry = selectedLimit - currentSpent;

  return (
    <div className="expense-form-page">
      <div className="card expense-form-card">
        <h1>{isEdit ? "تعديل المصروف" : "إضافة مصروف جديد"}</h1>
        <p className="page-subtitle">عبّي البيانات واضغط حفظ.</p>

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="اسم المصروف" name="title" value={form.title} onChange={handleChange}
            error={errors.title} placeholder="مثلاً: غداء، بنزين، كتاب..." />

          <div className="form-field">
            <label htmlFor="category">التصنيف</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => {
                const lim = Number(categoryLimits[c.value]) || 0;
                return (
                  <option key={c.value} value={c.value}>
                    {lim > 0 ? `${c.label} (الحد الشهري: ${formatMoney(lim)})` : c.label}
                  </option>
                );
              })}
            </select>
            <p className="category-limit-caption">
              {selectedLimit > 0 ? (
                <>
                  الحد الشهري لصنف «{catLabel}»: <strong>{formatMoney(selectedLimit)}</strong> •
                  المصروف حاليًا: {formatMoney(currentSpent)} •{" "}
                  {remainingBeforeEntry < 0 ? (
                    <span className="caption-danger">
                      متجاوز بـ {formatMoney(Math.abs(remainingBeforeEntry))}
                    </span>
                  ) : (
                    <span>المتبقي: {formatMoney(remainingBeforeEntry)}</span>
                  )}
                </>
              ) : (
                <>
                  الحد الشهري لصنف «{catLabel}»: غير محدد (
                  <Link to="/profile#category-limits">تحديد حد</Link>)
                </>
              )}
            </p>
          </div>

          <div className="form-row">
            <FormField label="المبلغ (ريال)" name="amount" type="number" min="0" step="0.01"
              value={form.amount} onChange={handleChange} error={errors.amount} />
            <FormField label="التاريخ" name="date" type="date" max={today()}
              value={form.date} onChange={handleChange} error={errors.date} />
          </div>

          {limitNotice}

          <div className="form-field">
            <label htmlFor="note">ملاحظة (اختياري)</label>
            <textarea id="note" name="note" rows="3" value={form.note} onChange={handleChange}
              aria-invalid={errors.note ? "true" : "false"} />
            {errors.note && <p className="field-error">{errors.note}</p>}
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn">{isEdit ? "حفظ التعديل" : "حفظ المصروف"}</button>
            <Link to="/dashboard" className="btn btn-outline">إلغاء</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
