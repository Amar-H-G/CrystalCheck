# Crystal People (Lite)

**Crystal People (Lite)** is an internal monthly performance check-in and growth coaching web app built for Crystal Group's 20-person team using **React (Vite, `.jsx`)**, **Tailwind CSS**, **Supabase**, and the **Groq API**.

It replaces heavy annual review forms with a fast, humane monthly rhythm: managers score three core dimensions (**Output Quality**, **Attendance**, **Teamwork**), refine rough notes into constructive feedback with AI, and spot early burnout/overload signals—while employees get a transparent chronological timeline and an actionable next-month growth plan.

---

## Core Features

### Role-Based Experience (Frictionless Demo Switcher)
- **Manager View (`Maya Lin`):** Log or update monthly check-ins (`1–5` ratings + feedback) for any of the 20 seeded Crystal Group team members, track monthly review coverage, filter the team directory by department, and monitor supportive 1:1 check-in nudges.
- **Employee View (20 Demo Personas):** Switch between any of the 20 team members to inspect their chronological score history, visual dimension averages, month-over-month trajectory chart, manager comments, and AI Growth & Action Plan.

### Meaningful Groq AI Integration (3 Workflows)
1. **Manager's Review Assistant (`AiFeedbackAssistant.jsx`):** Converts brief, rough, or overly blunt manager notes into constructive, specific, actionable, and bias-free feedback aligned with the 1–5 ratings. Managers can preview, edit, or discard before submitting.
2. **Employee Growth & Action Plan (`GrowthActionPlanCard.jsx`):** Analyzes an employee's historical monthly scores and manager comments to generate a concise strengths summary, growth opportunity, 3 concrete next-month action steps, and a 1:1 conversation topic (cached per review history signature and manually refreshable).
3. **Anomaly / Burnout Alert (`BurnoutAlertsPanel.jsx`):** Pairs deterministic multi-month trend detection (`anomalyDetector.js`) with Groq AI synthesis to surface empathetic, non-alarmist 1:1 check-in nudges (e.g., consecutive declines or high Teamwork paired with dropping Output/Attendance).

> **Graceful Fallbacks:** If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` or `VITE_GROQ_API_KEY` are not yet set in `.env`, the app runs smoothly in **Local Demo Mode** (persisting check-ins to `localStorage`) with deterministic fallback coaching drafts and trend nudges—never crashing or blocking evaluation.

---

## Project Architecture

```text
├── .env.example
├── supabase/
│   └── schema.sql                 # PostgreSQL schema, indexes, & RLS notes
├── src/
│   ├── app/
│   │   ├── App.jsx                # Root state wiring (auth, employees, reviews, AI)
│   │   └── AppShell.jsx           # Authenticated layout, banners, & role routing
│   ├── pages/
│   │   ├── LoginPage.jsx          # Manager & 20-employee demo role switcher
│   │   ├── ManagerDashboardPage.jsx
│   │   └── EmployeeTimelinePage.jsx
│   ├── components/
│   │   ├── AiFeedbackAssistant.jsx
│   │   ├── BurnoutAlertsPanel.jsx
│   │   ├── EmployeeTrendSummary.jsx
│   │   ├── GrowthActionPlanCard.jsx
│   │   ├── Navbar.jsx
│   │   ├── ReviewForm.jsx
│   │   ├── ScoreBadge.jsx
│   │   ├── ScoreSelector.jsx
│   │   ├── SeedDataBanner.jsx
│   │   ├── TeamOverviewTable.jsx
│   │   └── TimelineCard.jsx
│   ├── hooks/
│   │   ├── useAiInsights.js       # Growth plan caching + burnout analysis state
│   │   ├── useAuthRole.js         # Demo session & persona switcher
│   │   ├── useEmployees.js        # 20-member directory helpers
│   │   └── useReviews.js          # Supabase + local demo CRUD & seeding
│   ├── services/
│   │   ├── anomalyDetector.js     # Deterministic multi-month pattern detector
│   │   ├── groqService.js         # Groq Chat Completions client & 3 AI prompts
│   │   ├── reviewsApi.js          # Unified Supabase / localStorage persistence
│   │   └── supabaseClient.js      # Configured Supabase client guard
│   ├── data/
│   │   ├── teamMembers.js         # 20 Crystal Group team members
│   │   └── seedReviews.js         # Realistic multi-month demo check-ins
│   └── utils/
│       ├── dateUtils.js           # Month formatting & sorting
│       ├── scoreUtils.js          # Averages, trends, & tone mapping
│       └── validation.js          # Check-in form validation
```

---

## Setup & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it.
   - Creates `public.employees` (optional roster helper) and `public.monthly_reviews` with a unique index on `(employee_id, review_month)` for clean upserts.
   - Includes prototype RLS policies so the anon key can read, seed, and write immediately.

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```
Variables in `.env`:
- `VITE_SUPABASE_URL` — Found in Supabase Dashboard → Project Settings → API.
- `VITE_SUPABASE_ANON_KEY` — Your Supabase public anon key.
- `VITE_GROQ_API_KEY` — Created at [console.groq.com/keys](https://console.groq.com/keys).
- `VITE_GROQ_MODEL` *(optional)* — Defaults to `llama-3.3-70b-versatile`.

### 4. Start the App
```bash
npm run dev
```
Open the local URL printed by Vite. When signed into **Manager View** with an empty Supabase table, click **"Seed Demo Data"** in the top banner to populate all 20 employees and multi-month historical reviews in one click.

---

## Deployment Notes (Vercel / Netlify)

1. Push the repository to GitHub/GitLab.
2. Import the project into **Vercel** or **Netlify** (Build command: `npm run build`, Output directory: `dist`).
3. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GROQ_API_KEY`, and `VITE_GROQ_MODEL` in your hosting provider's **Environment Variables** settings.
4. *(Security note for production)*: Before exposing beyond an internal prototype, move Groq API calls behind a serverless Edge Function / API route so `GROQ_API_KEY` is never shipped to client browsers, and replace the prototype RLS policies with Supabase Auth JWT claims.
