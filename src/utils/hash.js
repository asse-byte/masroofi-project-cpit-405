// =============================================
// تشفير كلمة المرور (Hashing) باستخدام SHA-256
// لا نحفظ كلمة المرور كنص واضح أبدًا، نحفظ الناتج المشفّر فقط
// =============================================

// salt = البريد الإلكتروني، حتى لو مستخدمين اختاروا نفس كلمة المرور يطلع تشفير مختلف
export async function hashPassword(password, salt) {
  const text = salt + ":" + password;
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  // تحويل الناتج إلى نص hex مثل: "a3f5c9..."
  const bytes = Array.from(new Uint8Array(hashBuffer));
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}
