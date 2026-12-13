// =============================================
// لوحة المصاريف: الإحصائيات + البحث والفلترة + قائمة المصاريف
// =============================================
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../hooks/useExpenses";
import { CATEGORIES } from "../data/categories";
import { formatMoney, sumAmounts, today } from "../utils/format";
import { getCategoryLimitStatus, sumByCategory } from "../utils/limits";
import ExpenseItem from "../components/ExpenseItem";
import StatCard from "../components/StatCard";
import CategoryLimitsForm from "../components/CategoryLimitsForm";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();
  const { expenses, deleteExpense } = useExpenses();
  const location = useLocation();
  const navigate = useNavigate();

  // رسالة نجاح (مثلاً جاية من صفحة الإضافة/التعديل، أو بعد الحذف)
  const [message, setMessage] = useState(location.state?.message || "");

  // بعد ما نقرأ الرسالة نمسحها من سجل المتصفح، عشان ما ترجع تظهر لو سوّينا تحديث للصفحة
  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [editingLimits, setEditingLimits] = useState(false);

  // ---------- البحث والفلترة ----------
  const filteredExpenses = expenses
    .filter((e) => e.title.toLowerCase().includes(search.trim().toLowerCase()))
    .filter((e) => category === "all" || e.category === category)
    .sort((a, b) => b.date.localeCompare(a.date)); // الأحدث أولاً

  // ---------- الإحصائيات ----------
  const total = sumAmounts(expenses);
  const thisMonth = today().slice(0, 7); // مثل "2026-12"
  const monthExpenses = expenses.filter((e) => e.date.startsWith(thisMonth));
  const monthTotal = sumAmounts(monthExpenses);
  const budget = user.budget || 0;
  const remaining = budget - monthTotal;
  const percent = budget > 0 ? Math.round((monthTotal / budget) * 100) : 0;

  // ---------- حدود التصنيفات للشهر الحالي ----------
  const categoryLimits = user.categoryLimits || {};
  const monthByCategory = sumByCategory(monthExpenses);
  const activeCategoryLimits = CATEGORIES.filter((c) => Number(categoryLimits[c.value]) > 0).map(
    (c) => ({
      ...c,
      ...getCategoryLimitStatus(monthByCategory[c.value] || 0, categoryLimits[c.value]),
    })
  );
  const exceededCategories = activeCategoryLimits.filter((c) => c.status === "exceeded");
  const exceededCount = exceededCategories.length;

  function handleDelete(id) {
    if (window.confirm("متأكد إنك تبي تحذف هذا المصروف؟")) {
      deleteExpense(id);
      setMessage("تم حذف المصروف");
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>أهلاً {user.name}</h1>
          <p className="page-subtitle">هذا ملخص مصاريفك.</p>
        </div>
        <div className="dashboard-actions">
          <Link to="/report" className="btn btn-outline add-btn">تقرير المصاريف</Link>
          <Link to="/add" className="btn add-btn">+ إضافة مصروف</Link>
        </div>
      </div>

      {message && <div className="alert alert-success" role="status">{message}</div>}

      {exceededCount > 0 && (
        <div className="alert alert-error" role="alert">
          <strong>تحذير:</strong> تجاوزت حد المصروف الشهري في{" "}
          {exceededCategories
            .map(
              (c) =>
                `«${c.label}» (${formatMoney(c.spent)} من أصل ${formatMoney(c.limit)} — زيادة ${formatMoney(Math.abs(c.remaining))})`
            )
            .join("، ")}
          .
        </div>
      )}

      {/* بطاقات الإحصائيات */}
      <section className="stats" aria-label="الإحصائيات">
        <StatCard label="مجموع كل المصاريف" value={formatMoney(total)} />
        <StatCard label="مصاريف هذا الشهر" value={formatMoney(monthTotal)} />
        <StatCard
          label="المتبقي من الميزانية"
          value={budget > 0 ? formatMoney(remaining) : "غير محددة"}
          highlight={budget > 0 && remaining < 0}
        />
      </section>

      {/* شريط الميزانية */}
      {budget > 0 ? (
        <div className="budget-box">
          <p>
            صرفت {percent}% من ميزانيتك الشهرية ({formatMoney(budget)})
            {remaining < 0 && <strong className="over-budget"> - تجاوزت الميزانية!</strong>}
          </p>
          <div className="progress" role="progressbar" aria-valuenow={Math.min(percent, 100)}
            aria-valuemin="0" aria-valuemax="100" aria-label="نسبة الصرف من الميزانية">
            {/* عرض الشريط ما يزيد عن 100% حتى لو تجاوز الميزانية */}
            <div className={percent >= 100 ? "progress-bar progress-full" : "progress-bar"}
              style={{ width: Math.min(percent, 100) + "%" }}></div>
          </div>
        </div>
      ) : (
        <div className="alert alert-info">
          حدد ميزانيتك الشهرية من <Link to="/profile">صفحة حسابي</Link> عشان تتابع كم باقي لك.
        </div>
      )}

      {/* حدود المصاريف لكل تصنيف (هذا الشهر) */}
      <section className="category-limits-box" aria-label="حدود التصنيفات">
        <div className="category-limits-header">
          <div>
            <h2>حدود التصنيفات (هذا الشهر)</h2>
            {exceededCount > 0 && (
              <p className="limits-warning-summary">
                تنبيه: تجاوزت الحد المحدد في {exceededCount} {exceededCount === 1 ? "تصنيف" : "تصنيفات"}!
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-small btn-outline"
            onClick={() => setEditingLimits((prev) => !prev)}
          >
            {editingLimits ? "إخفاء التعديل" : activeCategoryLimits.length > 0 ? "تعديل الحدود" : "تحديد حدود التصنيفات"}
          </button>
        </div>

        {editingLimits && (
          <div className="category-limits-editor">
            <CategoryLimitsForm
              onSaved={() => setMessage("تم تحديث حدود التصنيفات")}
              onCancel={() => setEditingLimits(false)}
            />
          </div>
        )}

        {activeCategoryLimits.length > 0 ? (
          <div className="category-limits-grid">
            {activeCategoryLimits.map((item) => {
              const barClass =
                item.status === "exceeded"
                  ? "progress-bar progress-full"
                  : item.status === "warning"
                  ? "progress-bar progress-warning"
                  : "progress-bar";

              const statusLabel =
                item.status === "exceeded"
                  ? "تجاوزت الحد"
                  : item.status === "warning"
                  ? "قريب من الحد"
                  : "ضمن الحد";

              return (
                <div className={`category-limit-item limit-${item.status}`} key={item.value}>
                  <div className="category-limit-top">
                    <strong>{item.label}</strong>
                    <span className={`limit-badge limit-badge-${item.status}`}>{statusLabel}</span>
                  </div>
                  <p className="category-limit-numbers">
                    صرفت {formatMoney(item.spent)} من {formatMoney(item.limit)} ({item.percent}%)
                    {item.remaining < 0
                      ? ` • زيادة ${formatMoney(Math.abs(item.remaining))}`
                      : ` • متبقي ${formatMoney(item.remaining)}`}
                  </p>
                  <div
                    className="progress"
                    role="progressbar"
                    aria-valuenow={Math.min(item.percent, 100)}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label={`نسبة الصرف في ${item.label}`}
                  >
                    <div className={barClass} style={{ width: Math.min(item.percent, 100) + "%" }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          !editingLimits && (
            <p className="limits-empty-note">
              ما حددت حدود للتصنيفات بعد. تقدر تحط حد شهري خاص للمواصلات، الأكل والشرب، أو أي تصنيف ثاني.
            </p>
          )
        )}
      </section>

      {/* البحث والفلترة */}
      <div className="toolbar">
        <div className="form-field">
          <label htmlFor="search">بحث</label>
          <input id="search" type="search" placeholder="ابحث باسم المصروف..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="category">التصنيف</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">كل التصنيفات</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* قائمة المصاريف: 3 حالات
          1) ما في مصاريف أبدًا  2) في مصاريف بس البحث ما لقى شيء  3) نعرض النتائج */}
      {expenses.length === 0 ? (
        <div className="card center empty">
          <p>ما سجّلت أي مصروف للحين.</p>
          <Link to="/add" className="btn">أضف أول مصروف</Link>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="card center empty">
          <p>ما في نتائج تطابق البحث.</p>
        </div>
      ) : (
        <>
          <p className="results-info">
            عدد النتائج: {filteredExpenses.length} • المجموع: {formatMoney(sumAmounts(filteredExpenses))}
          </p>
          <ul className="expense-list">
            {filteredExpenses.map((expense) => (
              <ExpenseItem key={expense.id} expense={expense} onDelete={handleDelete} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
