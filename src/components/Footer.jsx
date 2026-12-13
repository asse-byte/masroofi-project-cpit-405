// =============================================
// Footer: أسفل الصفحة
// =============================================
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} مصروفي - مشروع مادة CPIT 405</p>
      <p className="footer-small">
        أسعار العملات من{" "}
        <a href="https://frankfurter.dev" target="_blank" rel="noreferrer">Frankfurter API</a>
      </p>
    </footer>
  );
}
