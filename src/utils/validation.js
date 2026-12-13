// =============================================
// دوال مساعدة للتحقق من المدخلات (Form Validation)
// =============================================

// التحقق من شكل البريد الإلكتروني: نص@نص.نص
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// التحقق أن القيمة رقم أكبر من صفر
export function isPositiveNumber(value) {
  const number = Number(value);
  return value !== "" && !isNaN(number) && number > 0;
}
