// =============================================
// ExpenseItem: عرض مصروف واحد في القائمة (مع زر تعديل وحذف)
// =============================================
import { Link } from "react-router-dom";
import { getCategory } from "../data/categories";
import { formatMoney } from "../utils/format";
import "./ExpenseItem.css";

export default function ExpenseItem({ expense, onDelete }) {
  const category = getCategory(expense.category);

  return (
    <li className="expense-item">
      <div className="expense-info">
        <h3>{expense.title}</h3>
        <p className="expense-meta">{category.label} • <span className="expense-date">{expense.date}</span></p>
        {expense.note && <p className="expense-note">{expense.note}</p>}
      </div>

      <strong className="expense-amount">{formatMoney(expense.amount)}</strong>

      <div className="expense-actions">
        <Link
          to={`/edit/${expense.id}`}
          className="btn btn-small btn-outline"
          aria-label={`تعديل ${expense.title}`}
        >
          تعديل
        </Link>
        <button
          className="btn btn-small btn-danger"
          onClick={() => onDelete(expense.id)}
          aria-label={`حذف ${expense.title}`}
        >
          حذف
        </button>
      </div>
    </li>
  );
}
