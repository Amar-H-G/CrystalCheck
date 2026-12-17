# Submission Note — Crystal People (Lite)

## (a) Why AI Was Used This Way Across the Three Features

In performance tooling, AI fails when it tries to *replace* human judgment (e.g., auto-generating scores or diagnosing employees). In **Crystal People (Lite)**, Groq AI is deliberately positioned as a **coaching and synthesis layer** around human-entered ratings:

1. **Manager's Review Assistant (Friction → Clarity):** Managers often have accurate observations in their head ("fast coder, missed 2 standups, seemed tired") but lack time to phrase them constructively—leading to either delayed check-ins or overly blunt comments. One-click Groq polishing converts rough notes into specific, bias-free, score-aligned feedback while keeping the manager in full control via an editable preview.
2. **Employee Growth & Action Plan (Feedback → Forward Momentum):** Monthly reviews often become write-only archives. By synthesizing multi-month score trajectories and past comments into three concrete next-month actions and a 1:1 starter topic, employees see clear continuity between past feedback and future growth. Caching plans per review-history signature keeps the experience fast and predictable.
3. **Anomaly / Burnout Alert (Deterministic Math → Empathetic Nudges):** Raw trend detection (consecutive 2-month drops, sharp dips, or high Teamwork paired with falling Output/Attendance) is handled deterministically in code so numbers are never hallucinated. Groq AI is only used on flagged cases to translate cold metrics into supportive, non-alarmist 1:1 check-in prompts—helping managers notice quiet overload early without punitive framing.

---

## (b) What I Would Improve With More Time

- **Server-Side AI Proxy (Edge Functions):** Move Groq API calls behind a Supabase Edge Function or backend endpoint so API keys remain strictly server-side, enabling per-user rate limiting and audit logging.
- **Real Authentication & Stricter RLS:** Replace the demo role switcher with Supabase Auth (magic links or Google Workspace SSO) and enforce JWT-based Row Level Security so employees can only read their own rows and managers only view/edit their direct reports.
- **Automated Monthly Check-In Cadence:** Add scheduled reminders (e.g., Slack/email nudges on the 25th of each month) for unreviewed team members plus lightweight 1:1 agenda templates.
- **Richer Longitudinal Exports & Calibration:** Support CSV/PDF quarterly summaries for HR calibration, private manager-only scratchpad notes separate from shared feedback, and peer kudos signals feeding into Teamwork context.
