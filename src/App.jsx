// =============================================
// App: هنا نحدد كل صفحات الموقع (Routes)
// الصفحات داخل <ProtectedRoute> تحتاج تسجيل دخول
// =============================================
import { Routes, Route, useParams } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ExpenseForm from "./pages/ExpenseForm";
import Converter from "./pages/Converter";
import Profile from "./pages/Profile";
import Report from "./pages/Report";
import NotFound from "./pages/NotFound";

// صفحة التعديل: key = رقم المصروف، عشان النموذج يتعبّى من جديد
// لما ننتقل من تعديل مصروف لتعديل مصروف ثاني (مثلاً بزر الرجوع في المتصفح)
function EditExpense() {
  const { id } = useParams();
  return <ExpenseForm key={id} />;
}

export default function App() {
  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          {/* صفحات عامة */}
          <Route path="/" element={<Home />} />

          {/* صفحات للزوار فقط */}
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />

          {/* صفحات محمية (تحتاج تسجيل دخول) */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          {/* key مختلف عشان النموذج يرجع فاضي لما ننتقل من التعديل للإضافة */}
          <Route path="/add" element={<ProtectedRoute><ExpenseForm key="add" /></ProtectedRoute>} />
          <Route path="/edit/:id" element={<ProtectedRoute><EditExpense /></ProtectedRoute>} />
          <Route path="/converter" element={<ProtectedRoute><Converter /></ProtectedRoute>} />
          <Route path="/report" element={<ProtectedRoute><Report /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* أي رابط غير موجود */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}
