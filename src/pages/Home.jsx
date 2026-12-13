// =============================================
// الصفحة الرئيسية: تعريف بالموقع ومميزاته
// =============================================
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

// مميزات الموقع (لإضافة ميزة: أضف عنصر جديد هنا)
const FEATURES = [
  { title: "سجّل مصاريفك", text: "أضف أي مصروف في ثواني مع التصنيف والتاريخ." },
  { title: "حدود لكل تصنيف", text: "ضع حد شهري للأكل والمواصلات وباقي التصنيفات وتابع تنبيهاتها." },
  { title: "تقارير شاملة", text: "استعرض التقرير الكامل لمصاريفك في أي وقت مع الطباعة والتصدير." },
  { title: "تحويل العملات", text: "حوّل مصاريفك لأي عملة بأسعار صرف محدثة يوميًا." },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <h1>تحكّم في مصروفك بسهولة</h1>
        <p className="hero-text">
          مصروفي موقع بسيط يساعد طلاب الجامعة والمغتربين على تسجيل مصاريفهم اليومية،
          ومعرفة وين يروح المصروف، والالتزام بميزانية شهرية.
        </p>

        {user ? (
          <Link to="/dashboard" className="btn hero-btn">اذهب إلى مصاريفي</Link>
        ) : (
          <div className="hero-buttons">
            <Link to="/register" className="btn hero-btn">ابدأ الآن مجانًا</Link>
            <Link to="/login" className="btn btn-outline hero-btn">تسجيل الدخول</Link>
          </div>
        )}
      </section>

      <section className="features" aria-label="مميزات الموقع">
        {FEATURES.map((feature) => (
          <div className="card feature" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
