// =============================================
// تصنيفات المصاريف
// لإضافة تصنيف جديد: أضف سطر جديد بنفس الشكل
// =============================================

export const CATEGORIES = [
  { value: "food", label: "أكل وشرب" },
  { value: "transport", label: "مواصلات" },
  { value: "study", label: "دراسة وكتب" },
  { value: "fun", label: "ترفيه" },
  { value: "bills", label: "فواتير" },
  { value: "other", label: "أخرى" },
];

// ترجع معلومات التصنيف من قيمته، مثلاً "food" => { label: "أكل وشرب" }
export function getCategory(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
}
