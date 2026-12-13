// =============================================
// دوال مساعدة لحساب والتحقق من حدود التصنيفات
// =============================================
import { CATEGORIES } from "../data/categories.js";

/**
 * حساب مجموع المصاريف لكل تصنيف.
 * ترجع كائن بالشكل: { food: 120, transport: 50, ... }
 */
export function sumByCategory(expenses) {
  const totals = {};
  for (const cat of CATEGORIES) {
    totals[cat.value] = 0;
  }
  for (const expense of expenses) {
    const key = totals[expense.category] !== undefined ? expense.category : "other";
    totals[key] += Number(expense.amount) || 0;
  }
  return totals;
}

/**
 * حساب حالة حد التصنيف مقارنةً بالمصروف الفعلي.
 */
export function getCategoryLimitStatus(spent, limit) {
  const safeLimit = Number(limit) || 0;
  const safeSpent = Number(spent) || 0;

  if (safeLimit <= 0) {
    return {
      limit: 0,
      spent: safeSpent,
      remaining: 0,
      percent: 0,
      status: "none",
    };
  }

  const remaining = safeLimit - safeSpent;
  const percent = Math.round((safeSpent / safeLimit) * 100);

  let status = "ok";
  if (safeSpent > safeLimit) {
    status = "exceeded";
  } else if (percent >= 80) {
    status = "warning";
  }

  return {
    limit: safeLimit,
    spent: safeSpent,
    remaining,
    percent,
    status,
  };
}

/**
 * تحويل حدود المستخدم المحفوظة إلى قيم نصية للنماذج.
 */
export function limitsToDraft(categoryLimits = {}) {
  const draft = {};
  for (const cat of CATEGORIES) {
    const val = categoryLimits[cat.value];
    draft[cat.value] = val && Number(val) > 0 ? String(val) : "";
  }
  return draft;
}

/**
 * التحقق من صحة مدخلات حدود التصنيفات وتحويلها لأرقام.
 */
export function validateCategoryLimits(draftLimits) {
  const errors = {};
  const parsed = {};

  for (const cat of CATEGORIES) {
    const raw = String(draftLimits[cat.value] ?? "").trim();
    if (raw === "") continue;

    const num = Number(raw);
    if (isNaN(num) || num < 0) {
      errors[cat.value] = "الحد لازم يكون رقم (صفر أو أكثر).";
    } else if (num > 0) {
      parsed[cat.value] = num;
    }
  }

  return { errors, parsed };
}
