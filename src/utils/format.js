// =============================================
// دوال مساعدة لتنسيق المبالغ والتواريخ
// =============================================

// تنسيق المبلغ: 25 => "25.00 ريال"
export function formatMoney(amount) {
  return Number(amount).toFixed(2) + " ريال";
}

// تاريخ اليوم بصيغة YYYY-MM-DD (حسب توقيت جهاز المستخدم)
export function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// مجموع مبالغ قائمة مصاريف
export function sumAmounts(expenses) {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}
