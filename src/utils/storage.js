// =============================================
// دوال بسيطة لحفظ وقراءة البيانات من localStorage
// (localStorage = مخزن داخل المتصفح يبقى حتى بعد إغلاق الصفحة)
// =============================================

// قراءة قيمة محفوظة، وإذا ما لقيناها نرجّع القيمة الافتراضية
export function readData(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch {
    return defaultValue;
  }
}

// حفظ قيمة (نحوّلها لنص JSON لأن localStorage يقبل نصوص فقط)
export function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// حذف قيمة محفوظة
export function removeData(key) {
  localStorage.removeItem(key);
}
