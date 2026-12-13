// =============================================
// صفحة 404: تظهر لأي رابط غير موجود
// =============================================
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card center">
      <h1>404</h1>
      <p>الصفحة اللي تدور عليها غير موجودة.</p>
      <Link to="/" className="btn">الرجوع للرئيسية</Link>
    </div>
  );
}
