# QuizMe 🧠✨  
**Smart Adaptive Quiz Platform with Admin Question Management + Analytics (Supabase + Postgres)**

![QuizMe Banner](assets/banner.png)

QuizMe is a clean, modern quiz web app that supports **timed quizzes**, a **question navigator**, **flag-for-review**, an **admin-only question manager (RLS-protected)**, and a **visual analytics dashboard**.

---

## 🚀 Features
- **Timed quiz experience** with progress + question navigator
- **Flag for Review**, Previous/Next navigation, and clear status indicators
- **Admin Question Management**
  - Add/edit questions
  - Difficulty tagging
  - JSON import/export + seeding tools
  - Protected with **Supabase RLS**
- **Analytics Dashboard**
  - Attempts, accuracy, time taken
  - History charts (Chart.js)
  - Attempts stored in Supabase (device-filtered)

---

## 🖼️ Screenshots

| Quiz Home | Quiz Question |
|---|---|
| ![](assets/screenshots/QuizAppMain.png) | ![](assets/screenshots/QuizAppQuestions.png) |

| Controls / Navigator | Analytics Dashboard |
|---|---|
| ![](assets/screenshots/QuizAppControls.png) | ![](assets/screenshots/QuizAppAnalytics.png) |

| Admin Tools | Admin Login |
|---|---|
| ![](assets/screenshots/QuizAppAdminTools.png) | ![](assets/screenshots/QuizAppQuestionsLogin.png) |

---

## 🧰 Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend-as-a-Service:** Supabase (Postgres + Auth + RLS)
- **Charts:** Chart.js
- **Hosting:** Any static host (GitHub Pages / Netlify / Vercel static) + Supabase

---

## 📁 Pages
- `index.html` → Quiz experience
- `analytics.html` → Analytics dashboard
- `admin.html` → Admin question management

---

## ✅ Quick Start (Local)
### Option A: VS Code Live Server (easiest)
1. Open the project folder in VS Code  
2. Install **Live Server** extension  
3. Right-click `index.html` → **Open with Live Server**

### Option B: Python HTTP server
```bash
python -m http.server 8000
```
Open:
- Quiz: `http://localhost:8000/index.html`
- Analytics: `http://localhost:8000/analytics.html`
- Admin: `http://localhost:8000/admin.html`

---

## 🗄️ Supabase Setup (Database + RLS)
1. Create a Supabase project  
2. In Supabase Dashboard → **SQL Editor**, run:
   - `supabase/schema.sql`
3. Add your Supabase keys in:
   - `js/supabaseClient.js`

> Tip: A template file is provided as `js/supabaseClient.example.js`.

---

## 🔐 Admin Access (Question Management)
To allow an authenticated user to access admin tools:
1. Supabase Dashboard → **Authentication → Users** → create a user (email + password)
2. Copy that user's **UUID**
3. In SQL Editor, run:
```sql
insert into admin_users(user_id) values ('<UUID>');
```

---

## 📦 Import / Export Questions (JSON)
On the Admin page you can:
- **Export JSON** (download your current question set)
- **Import JSON** (upload questions in bulk)
- **Seed Sample Questions** (optional starter data)

---

## 🧩 Project Structure
```bash
.
├── index.html
├── analytics.html
├── admin.html
├── css/
├── js/
├── supabase/
│   └── schema.sql
└── assets/
    ├── banner.svg
    └── screenshots/
```

---

## 🗺️ Roadmap (Ideas)
- Difficulty-based adaptive scoring
- User accounts + per-user analytics
- Question categories + search
- Export analytics report (PDF/CSV)

---

## 📄 License
MIT — see [LICENSE](LICENSE).
