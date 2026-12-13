// =============================================
// صفحة التقرير: تقرير شامل عن المصروفات في أي وقت
// مع ملخصات، توزيع التصنيفات، مقارنة الحدود، تصدير CSV، وطباعة
// =============================================
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../hooks/useExpenses";
import { CATEGORIES, getCategory } from "../data/categories";
import { formatMoney, sumAmounts, today } from "../utils/format";
import { getCategoryLimitStatus, sumByCategory } from "../utils/limits";
import StatCard from "../components/StatCard";
import "./Report.css";

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function Report() {
  const { user } = useAuth();
  const { expenses } = useExpenses();

  const currentMonth = today().slice(0, 7);
  const [period, setPeriod] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // ---------- فلترة المصاريف حسب الفترة والتصنيف ----------
  const filteredExpenses = expenses
    .filter((e) => {
      if (period === "thisMonth") return e.date.startsWith(currentMonth);
      if (period === "month") return selectedMonth ? e.date.startsWith(selectedMonth) : true;
      if (period === "range") {
        if (fromDate && e.date < fromDate) return false;
        if (toDate && e.date > toDate) return false;
        return true;
      }
      return true;
    })
    .filter((e) => categoryFilter === "all" || e.category === categoryFilter)
    .sort((a, b) => Number(b.amount) - Number(a.amount) || b.date.localeCompare(a.date));

  // ---------- وصف الفترة المعروضة ----------
  let periodLabel = "كل الفترات (تقرير شامل)";
  if (period === "thisMonth") {
    periodLabel = `هذا الشهر (${currentMonth})`;
  } else if (period === "month") {
    periodLabel = `شهر ${selectedMonth || "الكل"}`;
  } else if (period === "range") {
    const startText = fromDate || "البداية";
    const endText = toDate || "الآن";
    periodLabel = `من ${startText} إلى ${endText}`;
  }

  // ---------- إحصائيات التقرير ----------
  const total = sumAmounts(filteredExpenses);
  const count = filteredExpenses.length;
  const average = count > 0 ? total / count : 0;
  const highest = filteredExpenses.reduce(
    (max, item) => (!max || item.amount > max.amount ? item : max),
    null
  );

  // ---------- توزيع التصنيفات ----------
  const categoryLimits = user.categoryLimits || {};
  const isSingleMonth = period === "thisMonth" || (period === "month" && Boolean(selectedMonth));
  const referenceMonth = period === "month" && selectedMonth ? selectedMonth : currentMonth;
  const referenceMonthExpenses = expenses.filter(
    (e) =>
      e.date.startsWith(referenceMonth) &&
      (categoryFilter === "all" || e.category === categoryFilter)
  );

  const periodCategoryTotals = sumByCategory(filteredExpenses);
  const referenceMonthCategoryTotals = sumByCategory(referenceMonthExpenses);

  const categoryRows = CATEGORIES.filter(
    (c) => categoryFilter === "all" || c.value === categoryFilter
  ).map((cat) => {
    const catExpenses = filteredExpenses.filter((e) => e.category === cat.value);
    const catTotal = periodCategoryTotals[cat.value] || 0;
    const sharePercent = total > 0 ? Math.round((catTotal / total) * 100) : 0;
    const limit = Number(categoryLimits[cat.value]) || 0;
    const spentForLimit = isSingleMonth
      ? catTotal
      : referenceMonthCategoryTotals[cat.value] || 0;
    const limitStatus = getCategoryLimitStatus(spentForLimit, limit);

    return {
      ...cat,
      count: catExpenses.length,
      total: catTotal,
      sharePercent,
      limit,
      limitStatus,
    };
  }).sort((a, b) => b.total - a.total);

  const exceededCategoryRows = categoryRows.filter(
    (row) => row.limitStatus.status === "exceeded"
  );

  // ---------- الملخص الشهري ----------
  const monthlyMap = {};
  for (const e of filteredExpenses) {
    const monthKey = e.date.slice(0, 7);
    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { month: monthKey, count: 0, total: 0 };
    }
    monthlyMap[monthKey].count += 1;
    monthlyMap[monthKey].total += Number(e.amount) || 0;
  }
  const monthlyRows = Object.values(monthlyMap).sort((a, b) => b.month.localeCompare(a.month));

  // ---------- حالة الميزانية ----------
  const budget = user.budget || 0;
  const budgetComparisonSpent = isSingleMonth
    ? total
    : sumAmounts(expenses.filter((e) => e.date.startsWith(currentMonth)));
  const budgetComparisonLabel = isSingleMonth ? periodLabel : `الشهر الحالي (${currentMonth})`;
  const budgetRemaining = budget - budgetComparisonSpent;
  const budgetPercent = budget > 0 ? Math.round((budgetComparisonSpent / budget) * 100) : 0;

  // ---------- تصدير CSV ----------
  function handleExportCsv() {
    const headers = ["الرقم", "اسم المصروف", "التصنيف", "التاريخ", "المبلغ (ريال)", "الملاحظة"];
    const rows = filteredExpenses.map((e, index) => [
      index + 1,
      e.title,
      getCategory(e.category).label,
      e.date,
      Number(e.amount).toFixed(2),
      e.note || "",
    ]);
    rows.push(["", "الإجمالي", "", "", total.toFixed(2), `عدد المصاريف: ${count}`]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `masroofi-report-${today()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function renderLimitStatusBadge(limitStatus) {
    if (limitStatus.status === "none") {
      return <span className="report-badge badge-neutral">بدون حد</span>;
    }
    if (limitStatus.status === "exceeded") {
      return (
        <span className="report-badge badge-danger">
          متجاوز ({limitStatus.percent}%)
        </span>
      );
    }
    if (limitStatus.status === "warning") {
      return (
        <span className="report-badge badge-warning">
          قريب ({limitStatus.percent}%)
        </span>
      );
    }
    return (
      <span className="report-badge badge-ok">
        ضمن الحد ({limitStatus.percent}%)
      </span>
    );
  }

  return (
    <div className="report-page">
      <div className="report-top no-print">
        <div>
          <h1>تقرير المصروفات</h1>
          <p className="page-subtitle">اعرض التقرير الكامل لمصاريفك، واطبعه أو صدّره في أي وقت.</p>
        </div>
        <div className="report-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleExportCsv}
            disabled={filteredExpenses.length === 0}
          >
            تصدير CSV
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => window.print()}
            disabled={filteredExpenses.length === 0}
          >
            طباعة / حفظ PDF
          </button>
        </div>
      </div>

      {/* خيارات التقرير */}
      <section className="card report-filters no-print" aria-label="خيارات التقرير">
        <div className="report-filters-grid">
          <div className="form-field">
            <label htmlFor="report-period">الفترة</label>
            <select
              id="report-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="all">كل الفترات (التقرير الشامل)</option>
              <option value="thisMonth">هذا الشهر</option>
              <option value="month">شهر محدد</option>
              <option value="range">فترة مخصصة (من - إلى)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="report-category">التصنيف</label>
            <select
              id="report-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">كل التصنيفات</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {period === "month" && (
            <div className="form-field">
              <label htmlFor="report-month">اختر الشهر</label>
              <input
                id="report-month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
          )}

          {period === "range" && (
            <>
              <div className="form-field">
                <label htmlFor="report-from">من تاريخ</label>
                <input
                  id="report-from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="report-to">إلى تاريخ</label>
                <input
                  id="report-to"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      </section>

      {/* رأس التقرير للعرض والطباعة */}
      <section className="card report-header-card">
        <div className="report-title-row">
          <h2>ملخص التقرير — مصروفي</h2>
          <span className="report-date">تاريخ الإصدار: {today()}</span>
        </div>
        <div className="report-meta">
          <span><strong>المستخدم:</strong> {user.name}</span>
          <span><strong>الفترة:</strong> {periodLabel}</span>
          <span>
            <strong>التصنيف:</strong>{" "}
            {categoryFilter === "all" ? "كل التصنيفات" : getCategory(categoryFilter).label}
          </span>
        </div>
      </section>

      {expenses.length === 0 ? (
        <div className="card center report-empty">
          <p>ما عندك أي مصاريف مسجلة للحين عشان نطلع لها تقرير.</p>
          <Link to="/add" className="btn">أضف أول مصروف</Link>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="card center report-empty">
          <p>ما في مصاريف ضمن الفترة أو التصنيف المحدد.</p>
        </div>
      ) : (
        <>
          {/* بطاقات الملخص */}
          <section className="report-stats" aria-label="ملخص أرقام التقرير">
            <StatCard label="إجمالي المصاريف" value={formatMoney(total)} />
            <StatCard label="عدد المصاريف" value={String(count)} />
            <StatCard label="متوسط المصروف" value={formatMoney(average)} />
            <StatCard
              label="أعلى مصروف"
              value={highest ? formatMoney(highest.amount) : "—"}
            />
          </section>

          {exceededCategoryRows.length > 0 && (
            <div className="alert alert-error" role="alert">
              <strong>تحذير:</strong> تم تجاوز الحد الشهري في{" "}
              {exceededCategoryRows
                .map(
                  (r) =>
                    `«${r.label}» (${formatMoney(r.limitStatus.spent)} من أصل ${formatMoney(r.limit)})`
                )
                .join("، ")}
              .
            </div>
          )}

          {highest && (
            <div className="alert alert-info">
              أعلى مصروف في هذا التقرير: <strong>{highest.title}</strong> ({getCategory(highest.category).label}) بتاريخ{" "}
              {highest.date} بمبلغ <strong>{formatMoney(highest.amount)}</strong>.
            </div>
          )}

          {/* مقارنة الميزانية الشهرية */}
          {budget > 0 && categoryFilter === "all" && (
            <section className="card report-section">
              <h2>حالة الميزانية الشهرية ({budgetComparisonLabel})</h2>
              <p className="report-budget-line">
                الميزانية المحددة: <strong>{formatMoney(budget)}</strong> • المصروف:{" "}
                <strong>{formatMoney(budgetComparisonSpent)}</strong> ({budgetPercent}%) •{" "}
                {budgetRemaining < 0 ? (
                  <strong className="text-danger">
                    تجاوزت الميزانية بمقدار {formatMoney(Math.abs(budgetRemaining))}
                  </strong>
                ) : (
                  <span>المتبقي: <strong>{formatMoney(budgetRemaining)}</strong></span>
                )}
              </p>
            </section>
          )}

          {/* توزيع المصاريف حسب التصنيف */}
          <section className="card report-section">
            <h2>توزيع المصاريف حسب التصنيف</h2>
            <p className="report-section-note">
              مرتبة من الأكبر صرفًا إلى الأصغر • حالة الحد الشهري معروضة بناءً على مصاريف{" "}
              {isSingleMonth ? `شهر ${referenceMonth}` : `الشهر الحالي (${currentMonth})`}.
            </p>
            <div className="table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>التصنيف</th>
                    <th>العدد</th>
                    <th>الإجمالي</th>
                    <th>النسبة</th>
                    <th>الحد الشهري</th>
                    <th>حالة الحد</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryRows.map((row) => (
                    <tr key={row.value}>
                      <td><strong>{row.label}</strong></td>
                      <td>{row.count}</td>
                      <td>{formatMoney(row.total)}</td>
                      <td>
                        <div className="share-cell">
                          <span>{row.sharePercent}%</span>
                          <div className="share-bar-track" aria-hidden="true">
                            <div
                              className="share-bar-fill"
                              style={{ width: `${row.sharePercent}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td>{row.limit > 0 ? formatMoney(row.limit) : "غير محدد"}</td>
                      <td>{renderLimitStatusBadge(row.limitStatus)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* الملخص الشهري عند عرض أكثر من شهر */}
          {!isSingleMonth && monthlyRows.length > 0 && (
            <section className="card report-section">
              <h2>الملخص الشهري</h2>
              <div className="table-wrap">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>الشهر</th>
                      <th>عدد المصاريف</th>
                      <th>الإجمالي</th>
                      {budget > 0 && categoryFilter === "all" && <th>مقارنة بالميزانية</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyRows.map((row) => {
                      const pct = budget > 0 ? Math.round((row.total / budget) * 100) : 0;
                      return (
                        <tr key={row.month}>
                          <td><strong>{row.month}</strong></td>
                          <td>{row.count}</td>
                          <td>{formatMoney(row.total)}</td>
                          {budget > 0 && categoryFilter === "all" && (
                            <td>
                              {row.total > budget ? (
                                <span className="report-badge badge-danger">متجاوز ({pct}%)</span>
                              ) : (
                                <span className="report-badge badge-ok">ضمن الميزانية ({pct}%)</span>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* الجدول التفصيلي لكل المصاريف */}
          <section className="card report-section">
            <h2>سجل المصاريف التفصيلي ({count})</h2>
            <p className="report-section-note">مرتبة من الأكبر مصروفًا إلى الأصغر مصروفًا.</p>
            <div className="table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>اسم المصروف</th>
                    <th>التصنيف</th>
                    <th>التاريخ</th>
                    <th>المبلغ</th>
                    <th>الملاحظة</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((item, idx) => (
                    <tr key={item.id}>
                      <td>{idx + 1}</td>
                      <td><strong>{item.title}</strong></td>
                      <td>{getCategory(item.category).label}</td>
                      <td>{item.date}</td>
                      <td>{formatMoney(item.amount)}</td>
                      <td className="note-cell">{item.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="4"><strong>الإجمالي الكلي</strong></td>
                    <td colSpan="2"><strong>{formatMoney(total)}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
