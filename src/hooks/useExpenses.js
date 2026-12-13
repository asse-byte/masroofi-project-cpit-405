// =============================================
// useExpenses: هوك لإدارة مصاريف المستخدم الحالي
// (إضافة - تعديل - حذف) مع الحفظ في localStorage
// =============================================
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { readData, saveData } from "../utils/storage";

export function useExpenses() {
  const { user } = useAuth();

  // كل مستخدم له مكان حفظ خاص فيه، مثل: expenses_ali@gmail.com
  const storageKey = "expenses_" + user.email;

  const [expenses, setExpenses] = useState(() => readData(storageKey, []));

  // تحديث القائمة في الصفحة وفي localStorage مع بعض
  function save(newList) {
    setExpenses(newList);
    saveData(storageKey, newList);
  }

  function addExpense(expense) {
    const newExpense = { ...expense, id: Date.now().toString() };
    save([newExpense, ...expenses]);
  }

  function updateExpense(id, changes) {
    save(expenses.map((e) => (e.id === id ? { ...e, ...changes } : e)));
  }

  function deleteExpense(id) {
    save(expenses.filter((e) => e.id !== id));
  }

  return { expenses, addExpense, updateExpense, deleteExpense };
}
