# Technical Document — Crystal People (Lite)

## 1. System Architecture
Crystal People (Lite) is a client-rendered single-page application (**React 18 + Vite + Tailwind CSS**) backed by **Supabase (PostgreSQL)** for persistent storage and **Groq API (`llama-3.3-70b-versatile`)** for workflow-embedded AI coaching and synthesis.

```text
+--------------------------+       HTTPS (PostgREST)       +---------------------------+
| React SPA (Vite / .jsx)  | <---------------------------> | Supabase PostgreSQL       |
|  - ManagerDashboardPage  |                               |  - monthly_reviews        |
|  - EmployeeTimelinePage  |       HTTPS (Chat JSON)       |  - employees (helper)     |
|  - anomalyDetector.js    | <---------------------------> +---------------------------+
+--------------------------+                               | Groq Inference API        |
             |                                             |  - Review Polish          |
             +---- Local Fallback (localStorage)           |  - Growth & Action Plan   |
                   when env keys are absent                |  - Burnout Nudge Copy     |
                                                           +---------------------------+
```

**Separation of Concerns (Domain-Scoped Architecture):**
- **Pages & Components (`src/pages/{login,manager,employee}`, `src/components/{common,login,manager,employee}`)** remain presentation/interaction layers scoped by role.
- **Custom Hooks (`src/hooks/{common,manager,employee}`)** encapsulate shared auth/roster/reviews state (`useAuthRole`, `useEmployees`, `useReviews`), manager workflows (`useReviewSubmission`, `useReviewAssistant`, `useBurnoutAlerts`), and employee workflows (`useEmployeeTimeline`, `useGrowthActionPlan`).
- **Service Layer (`src/services/{common,reviews,ai}`)** separates base persistence (`supabaseClient.js`, `reviewsApi.js`), review CRUD & seeding (`reviewsService.js`, `seedService.js`), and Groq AI features (`groqClient.js`, `reviewAssistantService.js`, `growthPlanService.js`, `anomalyDetector.js`, `burnoutAlertService.js`).
- **Data & Utils (`src/data/{common,reviews}`, `src/utils/{common,reviews}`)** keep domain fixtures and pure helpers cleanly separated.

---

## 2. Data Model & Schema (`supabase/schema.sql`)
- **`public.monthly_reviews`**: Stores one row per `(employee_id, review_month)` enforced by a unique index (`idx_monthly_reviews_employee_month`), enabling idempotent upserts when a manager revisits a month.
  - Columns: `id` (UUID PK), `employee_id`, `employee_name`, `employee_role`, `review_month` (`YYYY-MM` regex check), `output_quality` (`1–5`), `attendance` (`1–5`), `teamwork` (`1–5`), `comment`, `ai_polished_comment`, `reviewer_name`, `created_at`, `updated_at`.
  - Secondary indexes on `(review_month DESC)` and `(employee_id, review_month DESC)` accelerate Manager Coverage queries and Employee Timeline loads.
- **`public.employees`**: Optional directory table synced during one-click seeding alongside the bundled 20-person roster in `src/data/common/teamMembers.js`.
- **RLS Posture**: Prototype enables RLS with permissive `anon, authenticated` policies so evaluators can run and seed immediately; production deployment swaps these for JWT role/UID checks.

---

## 3. Role & User Flow
1. **Login / Role Switcher (`LoginPage.jsx` + `Navbar.jsx`)**:
   - **Manager Role (`Maya Lin`)**: Lands on `ManagerDashboardPage.jsx`. Can select any of the 20 employees and a review month, score 1–5 across three dimensions, optionally polish notes via Groq AI, and submit/update directly to Supabase. Also views multi-month burnout nudges and can click any teammate to open their personal timeline.
   - **Employee Role**: Lands on `EmployeeTimelinePage.jsx` scoped to the chosen employee persona. Shows KPIs, visual dimension & trajectory charts, AI Growth & Action Plan, and chronological check-in cards.

---

## 4. Groq AI Workflow & Prompt Design
All three integrations use structured JSON mode (`response_format: { type: 'json_object' }`) with low temperatures (`0.35–0.4`) for predictable, grounded output:
1. **Manager's Review Assistant (`src/services/ai/reviewAssistantService.js` → `polishManagerReview`)**: Grounded strictly in the manager's draft notes and 1–5 scores. System prompt forbids inventing projects/events, removes vague or biased phrasing, calibrates tone to scores, and returns `{ polishedComment, improvements }` for editable preview before acceptance.
2. **Employee Growth & Action Plan (`src/services/ai/growthPlanService.js` → `generateEmployeeGrowthPlan`)**: Receives up to 6 chronological reviews (`month`, 3 scores, `feedback`) and returns `{ headline, strengthsSummary, growthSummary, actionSteps[3], oneOnOneTopic }`. Cached in `localStorage` via `useGrowthActionPlan.js` keyed by `employeeId::historySignature` to avoid redundant API calls until new check-in data arrives.
3. **Anomaly / Burnout Alert (`src/services/ai/anomalyDetector.js` + `src/services/ai/burnoutAlertService.js`)**: Uses a **two-stage hybrid design**. First, `anomalyDetector.js` deterministically detects consecutive declines, sharp single-month drops (`<= -2`), sustained low output (`<= 2` across 2+ months), and high-teamwork/low-output overload patterns. Only flagged signals are sent to Groq (`synthesizeBurnoutNudges`) to craft empathetic, non-alarmist 1:1 nudges (`{ nudgeTitle, supportiveMessage, suggestedQuestion }`), eliminating numeric hallucinations.

---

## 5. Key Trade-Offs & Guardrails
- **Deterministic Detection + LLM Framing**: Prevents AI from misreading raw trends or flagging healthy employees while keeping manager nudges human and constructive.
- **Client-Side Groq Calls vs. Backend Proxy**: Calling Groq directly from Vite minimizes setup friction for a 1-command prototype (`npm run dev`), at the cost of exposing `VITE_GROQ_API_KEY` in the browser bundle—addressed in production via an Edge Function proxy.
- **Graceful Degradation**: Missing keys, HTTP 429 rate limits, or network failures fall back cleanly to `localStorage` persistence and local rule-based drafts/nudges with transparent UI status badges.
