// =============================================
// الحساب التجريبي (للتقييم والتجربة)
// البيانات تنحفظ في متصفح كل زائر (localStorage)، فعشان الحساب يشتغل عند أي أحد
// نضيفه تلقائيًا أول ما ينفتح الموقع إذا ما كان موجود في هذا المتصفح.
// كلمة المرور محفوظة هنا مشفّرة فقط (نفس طريقة hash.js: SHA-256 للنص "email:password")
// =============================================
import { readData, saveData } from "../utils/storage";
import { today } from "../utils/format";

const DEMO_EMAIL = "cisseabdoulmalick120@gmail.com";

const DEMO_USER = {
  name: "Abdoul Malick Cisse",
  email: DEMO_EMAIL,
  password: "2887e9961639ced3421abd2b868accef96cdc6a158deddb6a2b5efacf5d16885",
  budget: 1500,
  categoryLimits: { food: 400, transport: 200, fun: 150 },
  createdAt: "2026-12-01T00:00:00.000Z",
};

// تاريخ يوم معيّن من الشهر الحالي (ما يتجاوز تاريخ اليوم)
function dayOfThisMonth(day) {
  const now = today();
  const date = now.slice(0, 8) + String(day).padStart(2, "0");
  return date > now ? now : date;
}

// مصاريف أمثلة عشان الإحصائيات والتقرير يكون فيها بيانات
function sampleExpenses() {
  return [
    { id: "demo-1", title: "غداء مع الزملاء", amount: 45, category: "food", date: dayOfThisMonth(2), note: "" },
    { id: "demo-2", title: "بنزين", amount: 90, category: "transport", date: dayOfThisMonth(3), note: "" },
    { id: "demo-3", title: "كتاب برمجة", amount: 120, category: "study", date: dayOfThisMonth(4), note: "مادة CPIT 405" },
    { id: "demo-4", title: "فاتورة الجوال", amount: 85, category: "bills", date: dayOfThisMonth(5), note: "" },
    { id: "demo-5", title: "سينما", amount: 60, category: "fun", date: dayOfThisMonth(6), note: "" },
    { id: "demo-6", title: "مشتريات بقالة", amount: 230, category: "food", date: dayOfThisMonth(8), note: "" },
    { id: "demo-7", title: "أوبر للجامعة", amount: 75, category: "transport", date: dayOfThisMonth(9), note: "" },
  ];
}

// نضيف الحساب التجريبي مرة وحدة فقط لكل متصفح (ما نغيّر شيء لو موجود)
export function ensureDemoAccount() {
  const users = readData("users", []);
  if (users.some((u) => u.email === DEMO_EMAIL)) return;

  saveData("users", [...users, DEMO_USER]);
  const expensesKey = "expenses_" + DEMO_EMAIL;
  if (readData(expensesKey, null) === null) {
    saveData(expensesKey, sampleExpenses());
  }
}
