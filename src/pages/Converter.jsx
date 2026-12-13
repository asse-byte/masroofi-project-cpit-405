// =============================================
// صفحة تحويل العملات (تستخدم API خارجي: Frankfurter)
// فيها: حالة تحميل (Loading) + رسالة خطأ + عرض النتيجة
// =============================================
import { useState } from "react";
import { useExpenses } from "../hooks/useExpenses";
import { CURRENCIES } from "../data/currencies";
import { getExchangeRate } from "../utils/currencyApi";
import { formatMoney, sumAmounts } from "../utils/format";
import { isPositiveNumber } from "../utils/validation";
import Loading from "../components/Loading";
import "./Converter.css";

export default function Converter() {
  const { expenses } = useExpenses();
  const total = sumAmounts(expenses);

  const [amount, setAmount] = useState(total > 0 ? total.toFixed(2) : "100");
  const [currency, setCurrency] = useState("USD");
  const [result, setResult] = useState(null);  // نتيجة التحويل
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConvert(e) {
    e.preventDefault();

    if (!isPositiveNumber(amount)) {
      setError("اكتب مبلغ صحيح أكبر من صفر.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // طلب سعر الصرف من الـ API
      const data = await getExchangeRate("SAR", currency);
      const value = Number(amount);

      setResult({
        amount: value,
        currency: currency,
        rate: data.rate,
        date: data.date,
        converted: value * data.rate,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false); // نوقف التحميل سواء نجح أو فشل
    }
  }

  // اسم العملة بالعربي من رمزها
  function currencyName(code) {
    return CURRENCIES.find((c) => c.code === code)?.name || code;
  }

  return (
    <div className="converter-page">
      <div className="card converter-card">
        <h1>تحويل العملات</h1>
        <p className="page-subtitle">حوّل أي مبلغ من الريال السعودي لعملة ثانية بسعر اليوم.</p>

        <div className="total-box">
          <span>مجموع مصاريفك: <strong>{formatMoney(total)}</strong></span>
          <button type="button" className="btn btn-small btn-outline"
            onClick={() => setAmount(total.toFixed(2))} disabled={total === 0}>
            استخدم المجموع
          </button>
        </div>

        <form onSubmit={handleConvert} noValidate>
          <div className="converter-row">
            <div className="form-field">
              <label htmlFor="amount">المبلغ (ريال سعودي)</label>
              <input id="amount" type="number" min="0" step="0.01" value={amount}
                onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="currency">إلى عملة</label>
              <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-full" disabled={loading}>
            {loading ? "جاري التحويل..." : "حوّل"}
          </button>
        </form>

        {/* الحالات الثلاث: تحميل / خطأ / نتيجة */}
        {loading && <Loading text="جاري جلب سعر الصرف..." />}

        {error && (
          <div className="alert alert-error converter-message" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="result" aria-live="polite">
            <p className="result-main">
              {formatMoney(result.amount)} = <strong>{result.converted.toFixed(2)} {result.currency}</strong>
            </p>
            <p className="result-details">
              {currencyName(result.currency)} • سعر الصرف: 1 ريال = {result.rate} {result.currency}
            </p>
            <p className="result-details">آخر تحديث للسعر: {result.date}</p>
          </div>
        )}
      </div>
    </div>
  );
}
