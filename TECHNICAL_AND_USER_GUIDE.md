# Crystal People (Lite) — Technical & User Guide

**Crystal People (Lite)** is an internal monthly performance check-in and growth coaching web application for Crystal Group's 20-person team, built with **React 18 (Vite, `.jsx`/`.js` only)**, **Tailwind CSS**, **Supabase (PostgreSQL)**, and the **Groq API**.

---

## Part 1 — Technical Guide

### 1.1 System Architecture

Crystal People (Lite) separates presentation (`pages/`, `components/`), state orchestration (`hooks/`), and I/O or analytics (`services/`, `data/`, `utils/`) by domain (`common`, `login`, `manager`, `employee`, `reviews`, `ai`).

![System Architecture Diagram](./docs/architecture-diagram.svg)

```mermaid
flowchart LR
  subgraph UI["Presentation Layer (.jsx)"]
    Login["LoginPage.jsx"]
    Mgr["ManagerDashboardPage.jsx"]
    Emp["EmployeeTimelinePage.jsx"]
  end

  subgraph State["Domain Hooks (.js)"]
    CommonHooks["hooks/common<br/>useAuthRole, useEmployees, useReviews"]
    MgrHooks["hooks/manager<br/>useReviewSubmission, useReviewAssistant, useBurnoutAlerts"]
    EmpHooks["hooks/employee<br/>useEmployeeTimeline, useGrowthActionPlan"]
  end

  subgraph Services["Services Layer (.js)"]
    RevSvc["reviews/reviewsService.js<br/>+ seedService.js"]
    BaseApi["common/reviewsApi.js<br/>+ supabaseClient.js"]
    GroqClient["ai/groqClient.js"]
    AiSvcs["ai/reviewAssistantService.js<br/>ai/growthPlanService.js<br/>ai/anomalyDetector.js + burnoutAlertService.js"]
  end

  subgraph External["Persistence & Inference"]
    Supa[("Supabase PostgreSQL<br/>monthly_reviews, employees")]
    Local[("localStorage Fallback<br/>crystal_people_reviews_v1")]
    Groq[("Groq API<br/>llama-3.3-70b-versatile")]
  end

  UI --> State
  CommonHooks --> RevSvc --> BaseApi
  MgrHooks --> AiSvcs --> GroqClient
  EmpHooks --> AiSvcs
  BaseApi -->|"VITE_SUPABASE_* set"| Supa
  BaseApi -->|"Keys absent"| Local
  GroqClient -->|"VITE_GROQ_API_KEY set"| Groq
  GroqClient -.->|"Missing key / 429 / JSON error"| AiSvcs
```

---

### 1.2 Directory Structure (`.jsx` / `.js` Only)

| Layer | Subfolder | Purpose & Key Modules |
| :--- | :--- | :--- |
| **App Shell** | `src/app/` | `App.jsx` (root wiring), `AppShell.jsx` (role routing, status banners, loading skeletons) |
| **Pages** | `src/pages/{login,manager,employee}/` | `LoginPage.jsx`, `ManagerDashboardPage.jsx`, `EmployeeTimelinePage.jsx` |
| **Components** | `src/components/common/` | `BrandLogo.jsx` (custom SVG mark), `Navbar.jsx`, `ScoreBadge.jsx`, `SeedDataBanner.jsx` |
| | `src/components/login/` | `ManagerLoginCard.jsx`, `EmployeeLoginCard.jsx` |
| | `src/components/manager/` | `ReviewForm.jsx`, `ScoreSelector.jsx`, `AiFeedbackAssistant.jsx`, `BurnoutAlertsPanel.jsx`, `TeamOverviewTable.jsx` |
| | `src/components/employee/` | `EmployeeTrendSummary.jsx`, `GrowthActionPlanCard.jsx`, `TimelineCard.jsx` |
| **Hooks** | `src/hooks/common/` | `useAuthRole.js` (`crystal_people_session_v1`), `useEmployees.js`, `useReviews.js` |
| | `src/hooks/manager/` | `useReviewSubmission.js`, `useReviewAssistant.js`, `useBurnoutAlerts.js` |
| | `src/hooks/employee/` | `useEmployeeTimeline.js`, `useGrowthActionPlan.js` (`crystal_growth_plan_cache_v1`) |
| **Services** | `src/services/common/` | `supabaseClient.js` (env guard), `reviewsApi.js` (Supabase + `localStorage` adapter) |
| | `src/services/reviews/` | `reviewsService.js` (`fetchAllReviews`, `upsertMonthlyReview`), `seedService.js` (`seedDemoDataToCloud`, `resetLocalDemoData`) |
| | `src/services/ai/` | `groqClient.js`, `reviewAssistantService.js`, `growthPlanService.js`, `anomalyDetector.js`, `burnoutAlertService.js` |
| **Data & Utils** | `src/data/{common,reviews}/` | `teamMembers.js` (`DEMO_MANAGER`, 20 `TEAM_MEMBERS`, `DEPARTMENTS`), `seedReviews.js` (`SEED_REVIEWS`) |
| | `src/utils/{common,reviews}/` | `dateUtils.js` (`getPreviousMonthsWindow`), `scoreUtils.js` (`computeEmployeeSummary`), `validation.js` |
| **Assets** | `scripts/`, `public/`, `supabase/` | `scripts/generate-logo.mjs`, `public/favicon.svg`, `public/crystal-people-logo.svg`, `supabase/schema.sql` |

---

### 1.3 Supabase Schema, Indexes, RLS & Fallback Mode

Schema defined in [`supabase/schema.sql`](./supabase/schema.sql):

| Table | Purpose | Key Columns & Constraints |
| :--- | :--- | :--- |
| `public.employees` | Optional 20-person roster mirror | `id TEXT PK`, `name`, `role`, `department`, `email UNIQUE`, `avatar_color`, `joined_month`, `created_at` |
| `public.monthly_reviews` | One row per employee per month | `id UUID PK`, `employee_id`, `employee_name`, `employee_role`, `review_month` (`^\d{4}-\d{2}$`), `output_quality` (`1–5`), `attendance` (`1–5`), `teamwork` (`1–5`), `comment`, `ai_polished_comment`, `reviewer_name`, `created_at`, `updated_at` |

**Indexes, Triggers & Access Control:**
- **Unique Upsert Key:** `idx_monthly_reviews_employee_month` on `(employee_id, review_month)` allows `onConflict: 'employee_id,review_month'` upserts without duplicates.
- **Query Indexes:** `idx_monthly_reviews_month (review_month DESC)` and `idx_monthly_reviews_employee_id (employee_id, review_month DESC)`.
- **Auto-Timestamp Trigger:** `trg_monthly_reviews_updated_at` executes `public.set_updated_at()` on row updates.
- **RLS & Role Access:** RLS is enabled on both tables with prototype policies (`FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)`), relying on Supabase's default `anon`/`authenticated` `public` schema table privileges. *(For production, replace with Supabase Auth JWT claims and explicit `GRANT`/`REVOKE` rules.)*
- **Local Fallback Mode:** When `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is missing or still holds `.env.example` placeholder text (`isSupabaseConfigured === false`), `reviewsApi.js` reads/writes `localStorage` under `crystal_people_reviews_v1`, auto-seeded with `SEED_REVIEWS`.

```mermaid
sequenceDiagram
  autonumber
  participant M as Manager (ReviewForm)
  participant H as useReviewSubmission
  participant S as reviewsService / reviewsApi
  participant DB as Supabase / localStorage

  M->>H: Select employee + month, score 1–5, write comment
  opt Optional AI Polish
    M->>H: Click "Polish with Groq AI"
    H-->>M: Editable constructive draft -> Accept
  end
  M->>H: Submit Check-In
  H->>H: validateReviewInput()
  H->>S: upsertMonthlyReview(payload)
  alt Supabase Configured
    S->>DB: upsert(..., onConflict: employee_id,review_month)
  else Local Demo Mode
    S->>DB: Update crystal_people_reviews_v1 in localStorage
  end
  DB-->>H: Saved row
  H-->>M: Immediate UI & KPI update
```

---

### 1.4 Three Groq AI Workflows & Guardrails

![Three Groq AI Workflows](./docs/ai-workflow-diagram.svg)

`src/services/ai/groqClient.js` targets `https://api.groq.com/openai/v1/chat/completions` (`llama-3.3-70b-versatile` default). If Groq returns HTTP 400 in strict `json_object` mode (`JSON_GENERATION_FAILED`), `callGroqChat` retries once without `response_format` and extracts JSON via `safeParseJson`. Missing keys, HTTP 429 rate limits, or malformed JSON never block the UI—services return deterministic local fallbacks.

```mermaid
flowchart TD
  Start["App Data: reviews[] + employees[]"] --> F1["Feature 1: Review Assistant<br/>reviewAssistantService.js"]
  Start --> F2["Feature 2: Growth & Action Plan<br/>growthPlanService.js"]
  Start --> Det["Stage 1: anomalyDetector.js<br/>Deterministic Rules"]

  Det -->|"2+ mo drop / >=2pt dip /<br/>Teamwork>=4 & Output<=2 /<br/>Sustained Output<=2"| F3["Feature 3: Burnout Nudges<br/>burnoutAlertService.js"]
  Det -->|"Healthy trend"| Clean["No flag raised"]

  F1 -->|"Groq JSON / Local Draft"| UI1["Editable Preview in ReviewForm"]
  F2 -->|"Groq JSON / Local Summary<br/>Cached in localStorage"| UI2["Strengths + 3 Actions + 1:1 Topic"]
  F3 -->|"Groq JSON / Rule Nudge"| UI3["Supportive 1:1 Nudge Card"]
```

| AI Feature | Input Context | Output Contract | Fallback & Caching |
| :--- | :--- | :--- | :--- |
| **1. Review Assistant** | `employeeName`, `employeeRole`, `reviewMonth`, 1–5 scores, `draftComment` | `{ polishedComment, improvements[] }` | Local score-aligned constructive draft; never overwrites without manager click |
| **2. Growth & Action Plan** | Up to 6 chronological reviews (`month`, 3 scores, `comment`) | `{ headline, strengthsSummary, growthSummary, actionSteps[3], oneOnOneTopic }` | Local trend summary; cached in `localStorage` by `employeeId::historySignature` |
| **3. Anomaly / Burnout Alert** | Flagged signals from `anomalyDetector.js` (last 3 months per flagged person) | `{ nudges: { [employeeId]: { nudgeTitle, supportiveMessage, suggestedQuestion } } }` | Deterministic rule-based supportive nudges (`defaultNudge`); malformed JSON suppressed silently |

---

## Part 2 — User Guide

### 2.1 Quick Setup & Seeding

1. **Install & Generate Assets (optional):**
   ```bash
   npm install
   npm run dev
   ```
2. **Database Setup (Supabase):** Run [`supabase/schema.sql`](./supabase/schema.sql) in Supabase **SQL Editor**.
3. **Environment Variables:** Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GROQ_API_KEY`, and optionally `VITE_GROQ_MODEL`.
4. **Seed Demo Data:** Open the app, enter **Manager View**, and click **Seed Demo Data** in the top banner (shown automatically when Supabase `monthly_reviews` is empty). In Local Demo Mode, use **Reset Seed Data** anytime to restore the default 20-member history.

---

### 2.2 Role Switcher (`LoginPage.jsx` & `Navbar.jsx`)

- **Enter as Manager:** Click **Enter Manager Dashboard** on the left card to sign in as `Maya Lin` (VP of Engineering & Operations).
- **Enter as Employee:** Choose any of the 20 team members from the dropdown on the right card (e.g., `Aarav Sharma` or `Elena Rostova`) and click **View Timeline**.
- **In-App Switching:** Use the top segmented toggle (`Manager` | `Employee`), the Employee dropdown in the navbar, or **Switch User** to return to the login screen. Navbar pills show live status (`Supabase Live` vs. `Local Demo`, and `Groq AI On` vs. `AI Fallback`).

---

### 2.3 Manager View Walkthrough (`ManagerDashboardPage.jsx`)

1. **Monitor Team KPIs:** Top 4 equal-height cards summarize **Team Members (20)**, **Current-Month Coverage**, **Overall Team Avg**, and **Check-In Nudges**.
2. **Log or Edit a Monthly Check-In (Left Panel — `ReviewForm.jsx`):**
   - Select a **Team Member** and **Review Month**. Existing check-ins auto-load for editing.
   - Score **1–5** (`Needs Support` to `Exceptional`) for **Output Quality**, **Attendance**, and **Teamwork**.
   - Type brief or rough notes under **Manager Feedback & Notes**.
   - *(Optional)* Click **Polish with Groq AI**, review/edit the constructive rewrite in the inline preview box, and click **Use Polished Feedback** (or **Keep Original**).
   - Click **Submit Monthly Check-In** (or **Update Monthly Check-In**) to persist and refresh all KPIs, nudges, and directory rows immediately.
3. **Review Supportive Check-In Nudges (Right Panel — `BurnoutAlertsPanel.jsx`):**
   - Scroll through flagged employees (`1:1 Suggested` or `Gentle Watch`) with multi-month score pills (`O`, `A`, `T`), pattern trigger, and a caring 1:1 starter question.
   - Click **Refresh AI Nudges** to re-run Groq synthesis, **Log New Check-In** to load that employee into the form, or **Open Timeline** to inspect their full history.
4. **Browse & Filter Team Directory (Bottom Full-Width Panel — `TeamOverviewTable.jsx`):**
   - Search by name, role, or department; filter with department pills (`All`, `Engineering`, `Product`, `Design`, `Operations`).
   - Adjust **Rows per page** (`6`, `10`, `20`) and navigate with **Previous**, page numbers, and **Next** (resets to page `1` on filter changes).
   - Use **Log / Edit** or **Timeline** on any row or mobile card.

---

### 2.4 Employee View Walkthrough (`EmployeeTimelinePage.jsx`)

1. **Switch Demo Persona:** Use the **Viewing Timeline (Demo Switcher)** dropdown in the profile card (or navbar) to inspect any of the 20 employees.
2. **Scan Personal KPIs & Charts (`EmployeeTrendSummary.jsx`):**
   - View **Overall Average**, **Month-over-Month** delta, **Strongest Area**, and **Check-Ins Logged**.
   - Inspect **Average Across Dimensions** progress bars and the **Monthly Score Trajectory** bar chart showing the **previous 5 months** (unlogged months in the 5-month window appear as `—` placeholders).
3. **Read Your Growth & Action Plan (`GrowthActionPlanCard.jsx`):**
   - Review your AI-synthesized headline, **Strengths Observed**, **Growth Opportunity**, **3 Action Steps for Next Month**, and **Next 1:1 Topic**.
   - Click **Regenerate Plan** to refresh insights on demand.
4. **Explore Check-In History (`TimelineCard.jsx`):**
   - Scroll chronological review cards showing dimension badges, month-over-month delta, manager feedback, and an `AI-Assisted Clarity` indicator when AI polish was applied.
   - Toggle **Newest First** / **Oldest First** as needed.
