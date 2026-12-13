// =============================================
// Loading: مؤشر التحميل (دائرة تدور + نص)
// =============================================
import "./Loading.css";

export default function Loading({ text = "جاري التحميل..." }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true"></span>
      <span>{text}</span>
    </div>
  );
}
