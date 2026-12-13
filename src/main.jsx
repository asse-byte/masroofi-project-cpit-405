// =============================================
// نقطة بداية التطبيق
// BrowserRouter => للتنقل بين الصفحات
// AuthProvider  => يخلي بيانات المستخدم متاحة لكل الصفحات
// =============================================
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./index.css";

// ملاحظة 1: ما استخدمنا <StrictMode> لأنه في وضع التطوير يشغّل useEffect مرتين
// (مثلاً عداد الزيارات راح يزيد 2 بدل 1)
// ملاحظة 2: useTransitions={false} يخلي التنقل بين الصفحات فوري،
// وهذا يمنع مشكلة إن زر "خروج" يودّيك لصفحة الدخول بدل الرئيسية
createRoot(document.getElementById("root")).render(
  <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
