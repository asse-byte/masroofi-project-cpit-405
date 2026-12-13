# Masroofi (مصروفي) — Personal Expense Tracker

**CPIT 405 – Web Application Development · Group Project**

**Live site:** https://asse-byte.github.io/masroofi-project-cpit-405/

**Test account** (ready in any browser, with sample expenses, a monthly budget and category limits):

- Email: `cisseabdoulmalick120@gmail.com`
- Password: `Dada4545`

You can also create a new account on the register page.

Masroofi is a simple, Arabic (RTL) web application that helps university students and expatriates record their daily expenses, see where their money goes, stay within a monthly budget, and convert their spending to other currencies using live exchange rates.

## Who benefits?

- **University students** with a limited monthly allowance who want to know where their money goes.
- **Expatriate students and workers** who send money home and need to convert amounts from SAR to their home currency.
- **Anyone on a tight budget** who wants a quick, free, no-install expense tracker.

## Features

| Feature | Description |
|---|---|
| Registration & login | Create an account and sign in. Passwords are hashed (SHA-256 with the email as salt) before being stored. Never stored as plain text. |
| Session management | The session is saved with an expiry time (24 hours); expired sessions are cleared automatically. |
| Protected routes | Dashboard, Add/Edit, Report, Converter and Profile require login. Visitors are redirected to the login page and sent back to the page they wanted after logging in. Logged-in users are redirected away from Login/Register. |
| Profile management | View account info, edit name and monthly budget, set category limits, log out. |
| Expenses (CRUD) | Add, edit and delete expenses (title, amount, category, date, note). Each user has their own list. |
| Search & filter | Search by title and filter by category; shows the count and total of the results. |
| Monthly budget | Statistics cards and a progress bar showing how much of the monthly budget was spent, with a warning when it is exceeded. |
| Category limits | A monthly spending limit for each category (food, transport, …) with progress bars, a warning near 80% and an alert when a limit is exceeded, also shown live while adding an expense. |
| Expense report | Full report for all time, this month, a chosen month or a date range: summary cards, category breakdown, monthly summary, detailed table, CSV export and print / save as PDF. |
| Currency converter (external API) | Converts any SAR amount to 13 currencies using the [Frankfurter API](https://frankfurter.dev), with loading indicator, error handling and user feedback. |
| Form validation | All forms validate input and show clear error messages under each field. |
| Data persistence | All data is saved in the browser's `localStorage`. |
| Responsive & accessible | Works on mobile and desktop; labels on all inputs, ARIA attributes for errors/loading, keyboard focus styles. |

## Technologies

- **React 19** (with Vite)
- **React Router 7** — routing and route protection
- **Context API + Hooks** — `AuthContext` for authentication, custom hook `useExpenses` for expenses
- **fetch()** — HTTP requests to the external API
- **CSS3** — one CSS file per page/component, CSS variables for the color theme
- **localStorage** — data persistence

## External API

**Frankfurter** — free exchange-rate API, no API key required.

```
GET https://api.frankfurter.dev/v2/rates?base=SAR&quotes=USD
→ [{ "date": "2026-12-01", "base": "SAR", "quote": "USD", "rate": 0.26667 }]
```

## Installation & running

Requirements: [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install      # install dependencies (first time only)
npm run dev      # start the development server
```

Open **http://localhost:5173** in the browser.

> Use `localhost`, not your network IP address. Password hashing uses the browser's Web Crypto API, which only works on `localhost` or `https`.

Build for production:

```bash
npm run build    # output in the dist/ folder
npm run preview  # preview the production build
```

## Deployment

The live version is hosted on GitHub Pages: **https://asse-byte.github.io/masroofi-project-cpit-405/**

- **Netlify:** build command `npm run build`, publish directory `dist`. The `public/_redirects` file makes page refresh work on all routes.
- **Vercel:** import the repository; Vite is detected automatically.
- **GitHub Pages:** `.github/workflows/deploy.yml` builds and deploys on every push to `main` (the base path is set with `VITE_BASE_PATH`).

## How to use

1. Open the home page and click **"ابدأ الآن مجانًا"** (Start now) to register.
2. After registering you land on **مصاريفي** (My expenses). Click **"+ إضافة مصروف"** to add an expense.
3. Use the search box and category filter to find expenses; use **تعديل / حذف** (Edit / Delete) on any item.
4. Go to **حسابي** (My account) to set your monthly budget and category limits, then return to the dashboard to see the progress bars.
5. Open **التقرير** (Report) to view the full report, filter it by period or category, export it as CSV, or print it.
6. Go to **تحويل العملات** (Currency converter), pick a currency and click **حوّل** (Convert).
7. Click **خروج** (Logout) to end the session.

## Project structure

```
src/
├── main.jsx                 # entry point (BrowserRouter + AuthProvider)
├── App.jsx                  # all routes
├── index.css                # global styles + color variables
├── context/
│   └── AuthContext.jsx      # register, login, logout, session, profile
├── hooks/
│   └── useExpenses.js       # add / edit / delete expenses + localStorage
├── components/              # reusable components
│   ├── Navbar.jsx / .css
│   ├── Footer.jsx / .css
│   ├── ProtectedRoute.jsx   # login required
│   ├── GuestRoute.jsx       # visitors only (login/register)
│   ├── FormField.jsx        # label + input + error message
│   ├── ExpenseItem.jsx / .css
│   ├── StatCard.jsx / .css
│   ├── CategoryLimitsForm.jsx / .css  # form for per-category limits
│   └── Loading.jsx / .css
├── pages/                   # one file per page (+ its CSS)
│   ├── Home, Register, Login, Dashboard,
│   ├── ExpenseForm (add + edit), Report, Converter, Profile, NotFound
├── data/
│   ├── categories.js        # expense categories
│   ├── currencies.js        # currencies for the converter
│   └── demoAccount.js       # built-in test account + sample expenses
└── utils/
    ├── storage.js           # localStorage helpers
    ├── hash.js              # password hashing (SHA-256)
    ├── validation.js        # email / number validation
    ├── format.js            # money & date formatting
    ├── limits.js            # category totals & limit status
    └── currencyApi.js       # Frankfurter API call + error handling
```

## Pages & routes

| Route | Page | Access |
|---|---|---|
| `/` | Home | Everyone |
| `/register` | Register | Visitors only |
| `/login` | Login | Visitors only |
| `/dashboard` | My expenses (stats, budget, search, list) | Logged in |
| `/add` | Add expense | Logged in |
| `/edit/:id` | Edit expense | Logged in |
| `/report` | Expense report (filters, CSV, print) | Logged in |
| `/converter` | Currency converter (API) | Logged in |
| `/profile` | My account | Logged in |
| `*` | 404 page | Everyone |

## Limitations

This is a front-end-only project: accounts and data live in the browser's `localStorage`, so they are per-browser and per-device. A production version would move authentication and data to a backend server with a database and server-side password hashing (e.g. bcrypt).

## Team

| Member | Role |
|---|---|
| _Name_ | Project Manager |
| _Name_ | Frontend Developer |
| _Name_ | Backend / Data Developer |

## References

- React documentation: https://react.dev
- React Router documentation: https://reactrouter.com
- Vite documentation: https://vite.dev
- Frankfurter API documentation: https://frankfurter.dev
- MDN Web Docs (localStorage, Fetch API, Web Crypto API): https://developer.mozilla.org
