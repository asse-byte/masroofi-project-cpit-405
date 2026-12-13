// =============================================
// الاتصال بالـ API الخارجي: Frankfurter (أسعار صرف العملات)
// مجاني وما يحتاج مفتاح (API Key)
// مثال للرابط: https://api.frankfurter.dev/v2/rates?base=SAR&quotes=USD
// =============================================

const API_URL = "https://api.frankfurter.dev/v2/rates";

// ترجع: { date, base, quote, rate }
export async function getExchangeRate(from, to) {
  let response;

  // 1) إرسال الطلب (إذا ما في إنترنت يصير خطأ هنا)
  try {
    response = await fetch(`${API_URL}?base=${from}&quotes=${to}`);
  } catch {
    throw new Error("تعذّر الاتصال بخادم أسعار العملات، تأكد من اتصالك بالإنترنت.");
  }

  // 2) التأكد أن الخادم رد بنجاح (مثلاً ليس 404 أو 500)
  if (!response.ok) {
    throw new Error("حدث خطأ في خادم أسعار العملات، حاول مرة ثانية بعد قليل.");
  }

  // 3) قراءة البيانات: الخادم يرجّع مصفوفة فيها عنصر لكل عملة
  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("ما لقينا سعر صرف لهذه العملة.");
  }

  return data[0];
}
