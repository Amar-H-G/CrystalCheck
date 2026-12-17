import { TEAM_MEMBERS } from '../common/teamMembers';

/**
 * Generates realistic multi-month sample check-ins across Crystal Group's 20-person team.
 * Intentionally models several realistic patterns:
 * - Aarav Sharma (emp-01): High performer showing a consecutive 2-month drop in Output Quality & Attendance while Teamwork stays 5/5 (classic overload/burnout nudge).
 * - Elena Rostova (emp-02): Steady growth trajectory across design deliverables.
 * - Liam O'Connor (emp-05): Sharp recent dip in Attendance & Output Quality after heavy on-call load.
 * - Noah Lindqvist (emp-09): Sustained low Output Quality despite high Teamwork.
 */
function buildSeedReviews() {
  const memberMap = Object.fromEntries(TEAM_MEMBERS.map((m) => [m.id, m]));

  const rawEntries = [
    // emp-01: Aarav Sharma (Overload / burnout signal)
    {
      employee_id: 'emp-01',
      review_month: '2026-07',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Strong architecture leadership on the payments queue and consistently clear sprint handoffs.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-01',
      review_month: '2026-08',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Delivered the billing pipeline migration ahead of schedule with zero regressions and mentored two junior engineers during code reviews.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-01',
      review_month: '2026-09',
      output_quality: 4,
      attendance: 4,
      teamwork: 5,
      comment: 'Handled several urgent API hotfixes while continuing to unblock teammates promptly. Slightly behind on sprint documentation.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-01',
      review_month: '2026-10',
      output_quality: 3,
      attendance: 3,
      teamwork: 5,
      comment: 'Always generous with pairing and incident support, though missed two morning standups and pushed back the cache refactor twice.',
      ai_polished_comment: 'Aarav consistently goes out of his way to unblock teammates during incidents. Over the past month, sprint velocity on the cache refactor slowed and morning standup attendance dipped—worth checking workload balance before next cycle.',
    },
    {
      employee_id: 'emp-01',
      review_month: '2026-11',
      output_quality: 2,
      attendance: 2,
      teamwork: 5,
      comment: 'Still the first to jump in when peers need help, but two PRs required major rework and PTO/late starts increased noticeably.',
      ai_polished_comment: 'Aarav remains a pillar of team support and collaboration. However, recent PR rework and irregular availability suggest he may be stretched too thin across support duties and core deliverables.',
    },

    // emp-02: Elena Rostova
    {
      employee_id: 'emp-02',
      review_month: '2026-07',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Established clean wireframe patterns for Q3 feature discovery.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-02',
      review_month: '2026-08',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Clean component explorations for the onboarding flow. Would benefit from earlier engineering handoff reviews.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-02',
      review_month: '2026-09',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Incorporated feedback quickly and ran tight design critiques with Product and Frontend.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-02',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'High-craft responsive specs shipped on time; partnered closely with Marcus to trim layout edge cases.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-02',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Led the Crystal People UI refresh end-to-end with remarkable clarity, accessibility rigor, and zero handoff friction.',
      ai_polished_comment: null,
    },

    // emp-03: Marcus Vance
    {
      employee_id: 'emp-03',
      review_month: '2026-09',
      output_quality: 3,
      attendance: 4,
      teamwork: 3,
      comment: 'Solid React delivery on the reporting table, though async status updates in Slack were sporadic.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-03',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Much stronger sprint visibility this month. Resolved several subtle state bugs cleanly.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-03',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 4,
      comment: 'Reliable daily presence and crisp execution on mobile breakpoints across the dashboard.',
      ai_polished_comment: null,
    },

    // emp-04: Priya Nair
    {
      employee_id: 'emp-04',
      review_month: '2026-09',
      output_quality: 5,
      attendance: 5,
      teamwork: 4,
      comment: 'Sharp Q4 roadmap scoping; stakeholders appreciated crisp trade-off memos.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-04',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Facilitated smooth alignment between Design and Engineering during scope changes.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-04',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Launched customer feedback loop ahead of target with clear success metrics.',
      ai_polished_comment: null,
    },

    // emp-05: Liam O'Connor
    {
      employee_id: 'emp-05',
      review_month: '2026-07',
      output_quality: 5,
      attendance: 5,
      teamwork: 4,
      comment: 'Kept cluster uptime at 99.98% and documented incident runbooks cleanly.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-05',
      review_month: '2026-08',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Proactively paired with backend squads to streamline staging rollouts.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-05',
      review_month: '2026-09',
      output_quality: 5,
      attendance: 5,
      teamwork: 4,
      comment: 'Automated zero-downtime DB backups and cut CI deploy times by 35%.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-05',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Covered extra on-call shifts during the cloud migration; steady reliability overall.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-05',
      review_month: '2026-11',
      output_quality: 2,
      attendance: 2,
      teamwork: 4,
      comment: 'Missed two Terraform review windows and seemed fatigued following back-to-back weekend incidents.',
      ai_polished_comment: null,
    },

    // emp-06: Sofia Mendoza
    {
      employee_id: 'emp-06',
      review_month: '2026-09',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Maintained 97% CSAT across enterprise renewals and ran warm handoffs with Onboarding.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-06',
      review_month: '2026-10',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Built the quarterly health-check playbook adopted across all customer accounts.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-06',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Consistent account stewardship; flagged two churn risks early enough for Product to intervene.',
      ai_polished_comment: null,
    },

    // emp-07: Kenji Takahashi
    {
      employee_id: 'emp-07',
      review_month: '2026-09',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Good progress on webhook retries; continue strengthening unit test coverage before opening PRs.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-07',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Noticeable jump in PR cleanliness and test coverage this sprint.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-07',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Co-owned the export microservice launch smoothly and documented edge cases thoroughly.',
      ai_polished_comment: null,
    },

    // emp-08: Amara Okafor
    {
      employee_id: 'emp-08',
      review_month: '2026-09',
      output_quality: 4,
      attendance: 5,
      teamwork: 4,
      comment: 'Delivered clean cohort retention dashboards for executive review.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-08',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 5,
      comment: 'Partnered closely with Growth Ops to standardize funnel attribution.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-08',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Spotted a telemetry drop within hours and saved weeks of skewed experiment data.',
      ai_polished_comment: null,
    },

    // emp-09: Noah Lindqvist
    {
      employee_id: 'emp-09',
      review_month: '2026-07',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Built initial regression checklist and helped triage QA backlog.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-09',
      review_month: '2026-08',
      output_quality: 3,
      attendance: 4,
      teamwork: 5,
      comment: 'Reliable daily check-ins and supportive pairing during sprint demos.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-09',
      review_month: '2026-09',
      output_quality: 2,
      attendance: 4,
      teamwork: 5,
      comment: 'Very supportive in bug bashes, though automated Playwright suite remained flaky across releases.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-09',
      review_month: '2026-10',
      output_quality: 2,
      attendance: 4,
      teamwork: 4,
      comment: 'Collaborates well with devs on repro steps, but regression test coverage targets were missed again.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-09',
      review_month: '2026-11',
      output_quality: 2,
      attendance: 4,
      teamwork: 5,
      comment: 'Great team energy and dependable presence; still struggling to stabilize flaky CI test selectors independently.',
      ai_polished_comment: null,
    },

    // emp-10: Chloe Bennett
    {
      employee_id: 'emp-10',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Synthesized 14 customer interviews into actionable insights for the check-in redesign.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-10',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 4,
      comment: 'Ran high-signal usability sessions that prevented two major navigation dead-ends.',
      ai_polished_comment: null,
    },

    // emp-11: Rohan Kulkarni
    {
      employee_id: 'emp-11',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Solid progress migrating internal auth tokens to short-lived sessions.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-11',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 4,
      comment: 'Dependable delivery and thorough architectural notes for peer review.',
      ai_polished_comment: null,
    },

    // emp-12: Hannah Kim
    {
      employee_id: 'emp-12',
      review_month: '2026-10',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Orchestrated smooth onboarding for two new hires and refreshed the team handbook.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-12',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Kept monthly check-in completion at 100% across Operations and Product.',
      ai_polished_comment: null,
    },

    // emp-13: Lucas Ferreira
    {
      employee_id: 'emp-13',
      review_month: '2026-10',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Shipped push notification fixes on iOS; keep tightening offline caching edge cases.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-13',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 4,
      teamwork: 5,
      comment: 'Strong collaboration with QA and clean 4.9-star mobile release.',
      ai_polished_comment: null,
    },

    // emp-14: Zara Al-Mansoor
    {
      employee_id: 'emp-14',
      review_month: '2026-10',
      output_quality: 5,
      attendance: 4,
      teamwork: 5,
      comment: 'Unblocked two enterprise security reviews with clear architecture diagrams.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-14',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Trusted technical partner across sales engineering and core product.',
      ai_polished_comment: null,
    },

    // emp-15: Ethan Brooks
    {
      employee_id: 'emp-15',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 3,
      teamwork: 4,
      comment: 'Fresh visual direction for the annual report; missed one morning design sync.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-15',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Consistent attendance this month and crisp illustration assets delivered early.',
      ai_polished_comment: null,
    },

    // emp-16: Meera Krishnan
    {
      employee_id: 'emp-16',
      review_month: '2026-10',
      output_quality: 5,
      attendance: 5,
      teamwork: 4,
      comment: 'Completed SOC2 dependency audit with zero overdue remediation tickets.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-16',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Hosted practical threat-modeling workshop that engineers loved.',
      ai_polished_comment: null,
    },

    // emp-17: Daniel Park
    {
      employee_id: 'emp-17',
      review_month: '2026-10',
      output_quality: 3,
      attendance: 4,
      teamwork: 4,
      comment: 'Accurate weekly KPI reporting; working on automating manual spreadsheet imports.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-17',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      comment: 'Automated three recurring reports, freeing 4 hours weekly for team analysis.',
      ai_polished_comment: null,
    },

    // emp-18: Nadia Kowalski
    {
      employee_id: 'emp-18',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Rewrote API quickstart docs; support tickets on auth dropped by 22%.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-18',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Stellar release notes and proactive doc PRs alongside engineering launches.',
      ai_polished_comment: null,
    },

    // emp-19: Samuel Boateng
    {
      employee_id: 'emp-19',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 4,
      teamwork: 5,
      comment: 'Warm, structured customer kickoffs; cut time-to-first-value by 3 days.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-19',
      review_month: '2026-11',
      output_quality: 4,
      attendance: 5,
      teamwork: 5,
      comment: 'Zero missed onboarding milestones and generous peer coverage during holidays.',
      ai_polished_comment: null,
    },

    // emp-20: Isla MacLeod
    {
      employee_id: 'emp-20',
      review_month: '2026-10',
      output_quality: 4,
      attendance: 5,
      teamwork: 4,
      comment: 'Standardized spacing tokens and keyboard focus rings across core components.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-20',
      review_month: '2026-11',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Shipped accessible modal and combobox primitives adopted by four product squads.',
      ai_polished_comment: null,
    },

    // Early 2026-12 check-ins
    {
      employee_id: 'emp-04',
      review_month: '2026-12',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Closed out Q4 planning smoothly and mentored two PM interns on spec clarity.',
      ai_polished_comment: null,
    },
    {
      employee_id: 'emp-06',
      review_month: '2026-12',
      output_quality: 5,
      attendance: 5,
      teamwork: 5,
      comment: 'Year-end renewals landed at 104% net retention with proactive executive check-ins.',
      ai_polished_comment: null,
    },
  ];

  return rawEntries.map((entry, idx) => {
    const member = memberMap[entry.employee_id];
    const [year, month] = entry.review_month.split('-').map(Number);
    const createdDate = new Date(Date.UTC(year, month - 1, 26, 15, 30, 0));
    return {
      id: `seed-${entry.employee_id}-${entry.review_month}-${idx}`,
      employee_id: entry.employee_id,
      employee_name: member.name,
      employee_role: member.role,
      review_month: entry.review_month,
      output_quality: entry.output_quality,
      attendance: entry.attendance,
      teamwork: entry.teamwork,
      comment: entry.comment,
      ai_polished_comment: entry.ai_polished_comment,
      reviewer_name: 'Maya Lin (Manager)',
      created_at: createdDate.toISOString(),
    };
  });
}

export const SEED_REVIEWS = buildSeedReviews();
