# دليل التعديلات السريعة - مشروع «مصروفي»

هذا الدليل لتجهيزكم لجلسة الدكتور: كل واحد عنده 3 إلى 4 دقائق يعدّل شيء على جهازه.
**تدرّبوا على كل تعديل هنا مرة وحدة على الأقل قبل يوم العرض.**

---

## أولاً: قبل يوم العرض (على كل لابتوب)

1. ثبّت [Node.js](https://nodejs.org) (نسخة LTS).
2. افتح مجلد المشروع في VS Code، وافتح الـ Terminal واكتب:
   ```bash
   npm install
   npm run dev
   ```
3. افتح المتصفح على: **http://localhost:5173**
4. سجّل حساب تجريبي وأضف 4 أو 5 مصاريف، عشان الموقع يكون فيه بيانات وقت العرض.

> تنبيه: افتحوا الموقع على `localhost` فقط، مو على IP الشبكة، لأن تشفير كلمة المرور ما يشتغل إلا على `localhost` أو `https`.

### اختصارات VS Code مهمة جداً

| الاختصار | وش يسوي |
|---|---|
| `Ctrl + P` | تفتح أي ملف بكتابة اسمه (مثلاً `Dashboard.css`) |
| `Ctrl + Shift + F` | تبحث عن نص في كل المشروع (مثلاً اسم الزر «إضافة مصروف») |
| `Ctrl + F` | تبحث داخل الملف المفتوح |
| `Ctrl + S` | حفظ، والموقع يتحدث تلقائياً بدون إعادة تشغيل |
| `Ctrl + Z` | تراجع عن آخر تعديل |

### الطريقة العامة لأي تعديل

1. **وين الشيء؟** دوّر على النص اللي يظهر في الموقع بـ `Ctrl + Shift + F`، يوديك للملف الصحيح.
2. **شكل أو مكان؟** عدّل ملف الـ CSS اللي اسمه نفس اسم الصفحة (مثلاً `Dashboard.jsx` ← `Dashboard.css`).
3. **نص أو وظيفة؟** عدّل ملف الـ `.jsx`.
4. احفظ (`Ctrl + S`) وشوف النتيجة في المتصفح.

---

## ثانياً: خريطة المشروع (أي ملف مسؤول عن أي شيء)

| تبي تعدّل... | الملف |
|---|---|
| ألوان الموقع كله، شكل الأزرار والحقول | `src/index.css` |
| الشريط العلوي (الروابط) | `src/components/Navbar.jsx` و `Navbar.css` |
| أسفل الصفحة | `src/components/Footer.jsx` و `Footer.css` |
| الصفحة الرئيسية | `src/pages/Home.jsx` و `Home.css` |
| التسجيل / الدخول | `src/pages/Register.jsx` / `Login.jsx` و `Auth.css` |
| لوحة المصاريف (الإحصائيات، البحث، القائمة) | `src/pages/Dashboard.jsx` و `Dashboard.css` |
| شكل المصروف الواحد في القائمة | `src/components/ExpenseItem.jsx` و `ExpenseItem.css` |
| نموذج إضافة/تعديل مصروف | `src/pages/ExpenseForm.jsx` و `ExpenseForm.css` |
| تحويل العملات (الـ API) | `src/pages/Converter.jsx` و `src/utils/currencyApi.js` |
| صفحة حسابي | `src/pages/Profile.jsx` و `Profile.css` |
| كل الصفحات والروابط (Routes) | `src/App.jsx` |
| تسجيل الدخول والجلسة | `src/context/AuthContext.jsx` |
| إضافة/تعديل/حذف المصاريف والحفظ | `src/hooks/useExpenses.js` |
| التصنيفات / العملات | `src/data/categories.js` / `src/data/currencies.js` |

---

## ثالثاً: التعديلات المتوقعة وحلها

### 1) «حرّك الزر لتحت شوي»

مثال: زر **«+ إضافة مصروف»** في لوحة المصاريف.
افتح `src/pages/Dashboard.css` وعدّل:

```css
.add-btn {
  margin-top: 40px;   /* كان 4px، زِد الرقم = ينزل لتحت */
}
```

- لتحت: `margin-top`، ولفوق: قلّل الرقم أو استخدم رقم سالب (`-10px`).
- يمين/يسار: `margin-right` / `margin-left`.

**إذا الزر ما له كلاس خاص** (مثل زر «حوّل» اللي كلاسه `btn btn-full` فقط): أضف له كلاس جديد في ملف الـ JSX:

```jsx
<button type="submit" className="btn btn-full convert-btn" disabled={loading}>
```

وبعدها في `Converter.css`:

```css
.convert-btn {
  margin-top: 30px;
}
```

> تنبيه: لا تعدّل `.btn` في `index.css` لأنها تغيّر **كل** أزرار الموقع.

### 2) «غيّر لون الموقع»

`src/index.css`، في أول الملف:

```css
--main-color: #7c3aed;   /* بنفسجي بدل الأخضر */
--main-dark: #5b21b6;
--main-light: #ede9fe;
```

- لون الخلفية: `--bg`
- لون أزرار الحذف: `--danger`

### 3) «غيّر نص أو عنوان»

دوّر على النص بـ `Ctrl + Shift + F` وعدّله مباشرة في ملف الـ JSX.
مثال: عنوان الصفحة الرئيسية في `Home.jsx`:

```jsx
<h1>تحكّم في مصروفك بسهولة</h1>
```

### 4) «أضف عداد زيارات للموقع» (طلبه الدكتور كمثال)

افتح `src/components/Footer.jsx` واستبدل محتواه بهذا:

```jsx
import { useEffect, useState } from "react";
import "./Footer.css";

export default function Footer() {
  const [visits, setVisits] = useState(0);

  // يشتغل مرة وحدة كل ما ينفتح الموقع
  useEffect(() => {
    const count = Number(localStorage.getItem("visits") || 0) + 1;
    localStorage.setItem("visits", count);
    setVisits(count);
  }, []);

  return (
    <footer className="footer">
      <p>عدد زيارات الموقع: {visits}</p>
      <p>© {new Date().getFullYear()} مصروفي - مشروع مادة CPIT 405</p>
      <p className="footer-small">
        أسعار العملات من{" "}
        <a href="https://frankfurter.dev" target="_blank" rel="noreferrer">Frankfurter API</a>
      </p>
    </footer>
  );
}
```

جرّب: سوِّ تحديث للصفحة (F5) وشوف الرقم يزيد.

**إذا سألك الدكتور كيف يشتغل:**
- `useState` يخزن الرقم ويعرضه.
- `useEffect` مع `[]` يشتغل مرة وحدة لما الصفحة تنفتح.
- الرقم محفوظ في `localStorage`، فيبقى حتى لو قفلت المتصفح.
- **ملاحظة صادقة:** هذا يحسب زيارات هذا المتصفح بس. لو تبي تحسب زيارات كل الناس لازم يكون العداد على سيرفر (Backend) أو خدمة خارجية.

> احنا شلنا `StrictMode` من `main.jsx` عشان العداد ما يزيد 2 بدل 1 في وضع التطوير.

### 5) «أضف تصنيف جديد للمصاريف»

`src/data/categories.js`، أضف سطر في القائمة:

```js
{ value: "health", label: "صحة وأدوية" },
```

يظهر تلقائياً في نموذج الإضافة وفي فلتر لوحة المصاريف.

### 6) «أضف عملة جديدة» أو «غيّر العملة الافتراضية»

- عملة جديدة: `src/data/currencies.js`
  ```js
  { code: "CNY", name: "يوان صيني" },
  ```
- العملة الافتراضية: في `src/pages/Converter.jsx`:
  ```jsx
  const [currency, setCurrency] = useState("EUR");   // كانت "USD"
  ```

### 7) «أضف صفحة جديدة (من نحن)»

**الخطوة 1:** أنشئ ملف `src/pages/About.jsx`:

```jsx
export default function About() {
  return (
    <div className="card">
      <h1>من نحن</h1>
      <p>نحن طلاب مادة CPIT 405، صممنا موقع مصروفي لمساعدة الطلاب على تنظيم مصاريفهم.</p>
    </div>
  );
}
```

**الخطوة 2:** في `src/App.jsx` أضف الاستيراد مع باقي الصفحات:

```jsx
import About from "./pages/About";
```

وأضف الـ Route **قبل** سطر `path="*"`:

```jsx
<Route path="/about" element={<About />} />
```

**الخطوة 3:** في `src/components/Navbar.jsx` أضف الرابط قبل `{user ? (`:

```jsx
<NavLink to="/about">من نحن</NavLink>
```

- **لو طلب تكون الصفحة محمية** (للمسجلين فقط): غلّفها بـ `ProtectedRoute`:
  ```jsx
  <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
  ```

### 8) «أضف حقل رقم الجوال في التسجيل مع تحقق»

**في `src/pages/Register.jsx`:**

1. أضف `phone` في الـ state:
   ```jsx
   const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
   ```
2. أضف التحقق داخل `validate()`:
   ```jsx
   if (!/^05\d{8}$/.test(form.phone)) newErrors.phone = "رقم الجوال لازم يبدأ بـ 05 ويتكون من 10 أرقام.";
   ```
3. أضف الحقل في النموذج (بعد حقل البريد):
   ```jsx
   <FormField label="رقم الجوال" name="phone" type="tel" value={form.phone}
     onChange={handleChange} error={errors.phone} placeholder="05xxxxxxxx" />
   ```
4. مرّر الرقم لدالة التسجيل:
   ```jsx
   await register(form.name.trim(), form.email.trim().toLowerCase(), form.password, form.phone);
   ```

**في `src/context/AuthContext.jsx`:** استقبل الرقم واحفظه:

```jsx
async function register(name, email, password, phone) {
```

وداخل `newUser` أضف سطر:

```jsx
phone,
```

**(اختياري) اعرضه في `src/pages/Profile.jsx`** داخل `<ul>`:

```jsx
<li>الجوال: {user.phone}</li>
```

> لو الدكتور قال «بس أضف الحقل والتحقق»، تكفي خطوات `Register.jsx` (1 و 2 و 3).

### 9) «خلّ كلمة المرور 8 أحرف على الأقل»

`src/pages/Register.jsx`، داخل `validate()`:

```jsx
if (form.password.length < 8) newErrors.password = "كلمة المرور لازم تكون 8 أحرف على الأقل.";
```

### 10) «أضف زر يحذف كل المصاريف»

**في `src/hooks/useExpenses.js`:** أضف الدالة قبل `return`:

```js
function clearAll() {
  save([]);
}
```

وأضفها في الـ return:

```js
return { expenses, addExpense, updateExpense, deleteExpense, clearAll };
```

**في `src/pages/Dashboard.jsx`:**

```jsx
const { expenses, deleteExpense, clearAll } = useExpenses();
```

أضف الدالة تحت `handleDelete`:

```jsx
function handleClearAll() {
  if (window.confirm("متأكد إنك تبي تحذف كل المصاريف؟")) {
    clearAll();
    setMessage("تم حذف كل المصاريف");
  }
}
```

وأضف الزر بعد زر «+ إضافة مصروف»:

```jsx
<button className="btn btn-danger" onClick={handleClearAll}>حذف الكل</button>
```

### 11) «أضف بطاقة إحصائية جديدة (عدد المصاريف)»

`src/pages/Dashboard.jsx`، داخل `<section className="stats">`:

```jsx
<StatCard label="عدد المصاريف" value={expenses.length} />
```

وفي `Dashboard.css` خلّ البطاقات 4 بدل 3:

```css
.stats {
  grid-template-columns: repeat(4, 1fr);
}
```

### 12) «رتّب المصاريف حسب المبلغ (الأكبر أولاً)»

`src/pages/Dashboard.jsx`، غيّر سطر الترتيب:

```jsx
.sort((a, b) => b.amount - a.amount); // الأكبر مبلغ أولاً
```

- من الأقدم للأحدث: `.sort((a, b) => a.date.localeCompare(b.date))`

### 13) «اسأل المستخدم قبل تسجيل الخروج»

`src/components/Navbar.jsx`، أول سطر في `handleLogout`:

```jsx
function handleLogout() {
  if (!window.confirm("تبي تسجّل خروج؟")) return;
  logout();
  navigate("/");
}
```

### 14) «غيّر مدة الجلسة»

`src/context/AuthContext.jsx`:

```jsx
const SESSION_HOURS = 1;   // ساعة وحدة بدل 24
```

### 15) «كبّر الخط / غيّر حجم العنوان»

- حجم العنوان الرئيسي في الصفحة الرئيسية: `Home.css` ← `.hero h1 { font-size: 3rem; }`
- كل العناوين `h1`: `index.css` ← `h1 { font-size: ... }`
- خط الموقع كله: `index.css` ← `body { font-size: 18px; }`

---

## رابعاً: أسئلة متوقعة من الدكتور وأجوبتها المختصرة

| السؤال | الجواب المختصر |
|---|---|
| وش فكرة الموقع؟ | موقع يساعد الطلاب والمغتربين يسجلون مصاريفهم، يعرفون وين يروح المصروف، يلتزمون بميزانية شهرية، ويحوّلون المبالغ لعملات ثانية. |
| مين المستفيد؟ | طلاب الجامعة، المغتربين اللي يحوّلون فلوس لأهلهم، وأي أحد ميزانيته محدودة. |
| وش التقنيات؟ | React مع Vite، وReact Router للتنقل، وContext API للدخول، وfetch للـ API، وCSS، وlocalStorage للحفظ. |
| وش الـ API اللي استخدمتوه؟ | Frankfurter لأسعار صرف العملات، مجاني وما يحتاج مفتاح. الكود في `utils/currencyApi.js`. |
| وش يصير لو النت فصل في صفحة التحويل؟ | يطلع للمستخدم رسالة خطأ واضحة بدل ما يخرب الموقع (`try/catch` في `currencyApi.js`). |
| كيف تحمون الصفحات؟ | مكوّن `ProtectedRoute`: إذا ما في مستخدم مسجّل، يحوّله لصفحة الدخول، وبعد الدخول يرجّعه للصفحة اللي كان يبيها. |
| وين تنحفظ البيانات؟ | في `localStorage` داخل المتصفح. كل مستخدم له مفتاح خاص لمصاريفه (`expenses_الإيميل`). |
| هل كلمة المرور محفوظة كنص؟ | لا، نشفّرها بـ SHA-256 (مع الإيميل كـ salt) ونحفظ الناتج المشفّر فقط. الكود في `utils/hash.js`. |
| كيف تشتغل الجلسة؟ | نحفظ `session` فيها الإيميل ووقت الانتهاء (24 ساعة). إذا انتهى الوقت ينحذف ويرجع المستخدم لصفحة الدخول. |
| وش `useState`؟ | يخزن بيانات تتغير في الصفحة، وكل ما تتغير الصفحة تتحدث تلقائياً. |
| وش `useEffect`؟ | كود يشتغل بعد ما الصفحة تظهر (مثلاً عداد الزيارات). مع `[]` يشتغل مرة وحدة. |
| وش Context؟ | طريقة نشارك فيها بيانات (مثل المستخدم الحالي) مع كل الصفحات بدون ما نمررها من صفحة لصفحة. |
| وش الفرق بين `Link` و `<a>`؟ | `Link` ينقلك بين صفحات React بدون إعادة تحميل الموقع، و`<a>` يعيد تحميل الصفحة كاملة. |
| ليش `key` في القوائم؟ | عشان React يعرف أي عنصر تغيّر أو انحذف ويحدّثه هو بس. |
| وش عيوب المشروع؟ | البيانات في المتصفح فقط (ما تنتقل بين الأجهزة). النسخة الحقيقية تحتاج سيرفر وقاعدة بيانات. |

---

## خامساً: نصائح ليوم العرض

- كل واحد يعرف **كل** المشروع، مو بس الجزء اللي كتبه.
- خلّ الموقع شغّال (`npm run dev`) والـ VS Code مفتوح قبل ما يجيك دورك.
- لو صار خطأ أحمر في المتصفح: اقرأ الرسالة، غالباً فيها اسم الملف ورقم السطر. وإذا تلخبطت، `Ctrl + Z` يرجعك.
- اشرح وأنت تعدّل: «بفتح ملف كذا، لأن هذا الزر موجود فيه، وبغيّر كذا».
