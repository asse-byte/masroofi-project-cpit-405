// =============================================
// CategoryLimitsForm: نموذج تحديد حد المصروف الشهري لكل تصنيف
// يُستخدم في صفحة حسابي أو مباشرة من لوحة المصاريف
// =============================================
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../data/categories";
import { formatMoney } from "../utils/format";
import { limitsToDraft, validateCategoryLimits } from "../utils/limits";
import FormField from "./FormField";
import "./CategoryLimitsForm.css";

export default function CategoryLimitsForm({ onSaved, onCancel }) {
  const { user, updateProfile } = useAuth();
  const [draft, setDraft] = useState(() => limitsToDraft(user.categoryLimits));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  function handleChange(categoryValue, value) {
    setDraft((prev) => ({ ...prev, [categoryValue]: value }));
  }

  function handleClearAll() {
    const empty = {};
    for (const cat of CATEGORIES) {
      empty[cat.value] = "";
    }
    setDraft(empty);
    setErrors({});
    setMessage("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const { errors: newErrors, parsed } = validateCategoryLimits(draft);
    setErrors(newErrors);
    setMessage("");
    if (Object.keys(newErrors).length > 0) return;

    updateProfile({ categoryLimits: parsed });
    setMessage("تم حفظ حدود التصنيفات بنجاح");
    if (onSaved) onSaved(parsed);
  }

  const totalLimits = CATEGORIES.reduce(
    (sum, cat) => sum + (Number(draft[cat.value]) > 0 ? Number(draft[cat.value]) : 0),
    0
  );

  return (
    <form className="category-limits-form" onSubmit={handleSubmit} noValidate>
      <p className="limits-hint">
        اترك الحقل فاضياً أو 0 إذا ما تبي تحط حد لتصنيف معين.
        {user.budget > 0 && (
          <span>
            {" "}• مجموع الحدود الحالية: <strong>{formatMoney(totalLimits)}</strong> من أصل{" "}
            <strong>{formatMoney(user.budget)}</strong>
          </span>
        )}
      </p>

      {message && <div className="alert alert-success" role="status">{message}</div>}

      <div className="limits-inputs-grid">
        {CATEGORIES.map((cat) => (
          <FormField
            key={cat.value}
            label={`${cat.label} (ريال)`}
            name={`limit-${cat.value}`}
            type="number"
            min="0"
            step="1"
            value={draft[cat.value]}
            onChange={(e) => handleChange(cat.value, e.target.value)}
            error={errors[cat.value]}
            placeholder="بدون حد"
          />
        ))}
      </div>

      <div className="limits-form-actions">
        <button type="submit" className="btn">حفظ حدود التصنيفات</button>
        <button type="button" className="btn btn-outline" onClick={handleClearAll}>
          مسح الحقول
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            إغلاق
          </button>
        )}
      </div>
    </form>
  );
}
