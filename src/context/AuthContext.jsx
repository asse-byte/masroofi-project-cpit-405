// =============================================
// AuthContext: إدارة تسجيل الدخول والحساب لكل الموقع
// أي صفحة تقدر تعرف مين المستخدم الحالي عن طريق useAuth()
// =============================================
import { createContext, useContext, useState } from "react";
import { readData, saveData, removeData } from "../utils/storage";
import { hashPassword } from "../utils/hash";
import { ensureDemoAccount } from "../data/demoAccount";

const AuthContext = createContext(null);

// مدة الجلسة: بعدها يحتاج المستخدم يسجّل دخول من جديد
const SESSION_HOURS = 24;

// نحذف كلمة المرور المشفّرة قبل ما نحط المستخدم في الـ state
function withoutPassword(user) {
  const { password, ...rest } = user;
  return rest;
}

// عند فتح الموقع: نقرأ الجلسة المحفوظة ونتأكد أنها ما انتهت
function loadSession() {
  ensureDemoAccount(); // الحساب التجريبي متاح في أي متصفح

  const session = readData("session", null);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    removeData("session"); // الجلسة انتهت
    return null;
  }

  const users = readData("users", []);
  const user = users.find((u) => u.email === session.email);
  return user ? withoutPassword(user) : null;
}

export function AuthProvider({ children }) {
  // user = المستخدم الحالي، أو null إذا ما في أحد مسجّل دخول
  const [user, setUser] = useState(loadSession);

  // حفظ الجلسة مع وقت انتهائها
  function startSession(email) {
    const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
    saveData("session", { email, expiresAt });
  }

  // ---------- إنشاء حساب جديد ----------
  async function register(name, email, password) {
    const users = readData("users", []);

    if (users.some((u) => u.email === email)) {
      throw new Error("هذا البريد الإلكتروني مسجّل مسبقًا، جرّب تسجيل الدخول.");
    }

    const newUser = {
      name,
      email,
      password: await hashPassword(password, email), // نحفظ النسخة المشفّرة فقط
      budget: 0,
      categoryLimits: {},
      createdAt: new Date().toISOString(),
    };

    saveData("users", [...users, newUser]);
    startSession(email);
    setUser(withoutPassword(newUser));
  }

  // ---------- تسجيل الدخول ----------
  async function login(email, password) {
    const users = readData("users", []);
    const hashed = await hashPassword(password, email);
    const found = users.find((u) => u.email === email && u.password === hashed);

    if (!found) {
      throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    startSession(email);
    setUser(withoutPassword(found));
  }

  // ---------- تسجيل الخروج ----------
  function logout() {
    removeData("session");
    setUser(null);
  }

  // ---------- تعديل بيانات الحساب (الاسم، الميزانية) ----------
  function updateProfile(changes) {
    const users = readData("users", []);
    const updatedUsers = users.map((u) =>
      u.email === user.email ? { ...u, ...changes } : u
    );
    saveData("users", updatedUsers);
    setUser({ ...user, ...changes });
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

// هوك مختصر: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
