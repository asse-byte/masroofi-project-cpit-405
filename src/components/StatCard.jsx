// =============================================
// StatCard: بطاقة صغيرة لعرض رقم (مثل المجموع الكلي)
// =============================================
import "./StatCard.css";

export default function StatCard({ label, value, highlight }) {
  return (
    <div className={highlight ? "stat-card stat-card-warning" : "stat-card"}>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}
