import { callGroqChat, safeParseJson } from './groqClient';

/**
 * AI Feature 2: Employee Growth & Action Plan
 * Analyzes an employee's historical monthly scores and manager comments
 * to summarize strengths/growth and propose concrete next-month actions.
 */
export async function generateEmployeeGrowthPlan({ employee, reviews }) {
  const chronological = [...(reviews || [])].sort((a, b) =>
    a.review_month.localeCompare(b.review_month)
  );

  if (!chronological.length) {
    return {
      plan: null,
      usedFallback: true,
      error: 'No check-in history available yet to generate a growth plan.',
    };
  }

  const fallbackPlan = buildLocalGrowthPlan(employee, chronological);

  try {
    const condensedHistory = chronological.slice(-6).map((r) => ({
      month: r.review_month,
      output_quality: r.output_quality,
      attendance: r.attendance,
      teamwork: r.teamwork,
      feedback: r.comment,
    }));

    const content = await callGroqChat({
      temperature: 0.4,
      maxTokens: 650,
      jsonMode: true,
      messages: [
        {
          role: 'system',
          content:
            'You are a thoughtful career coach for Crystal Group. Given an employee\'s role and chronological monthly check-in scores (1-5) and manager comments, generate a personalized, encouraging, practical Growth & Action Plan. ' +
            'Stay grounded strictly in the provided scores and comments. ' +
            'Return strict JSON with keys: ' +
            '"headline" (string, max 14 words), ' +
            '"strengthsSummary" (string, 2 concise sentences), ' +
            '"growthSummary" (string, 1-2 concise sentences identifying trends or opportunities), ' +
            '"actionSteps" (array of 3 objects each with "title" (max 6 words) and "detail" (1 concrete sentence for next month)), ' +
            '"oneOnOneTopic" (string, 1 practical question/topic to bring to their next 1:1).',
        },
        {
          role: 'user',
          content: JSON.stringify({
            employee: {
              name: employee.name,
              role: employee.role,
              department: employee.department,
            },
            monthly_history: condensedHistory,
          }),
        },
      ],
    });

    const parsed = safeParseJson(content);
    return {
      plan: {
        headline: parsed.headline || fallbackPlan.headline,
        strengthsSummary: parsed.strengthsSummary || fallbackPlan.strengthsSummary,
        growthSummary: parsed.growthSummary || fallbackPlan.growthSummary,
        actionSteps:
          Array.isArray(parsed.actionSteps) && parsed.actionSteps.length > 0
            ? parsed.actionSteps.slice(0, 4)
            : fallbackPlan.actionSteps,
        oneOnOneTopic: parsed.oneOnOneTopic || fallbackPlan.oneOnOneTopic,
        generatedAt: new Date().toISOString(),
      },
      usedFallback: false,
      error: null,
    };
  } catch (err) {
    const isJsonIssue =
      err.code === 'JSON_GENERATION_FAILED' ||
      err.code === 'JSON_PARSE_FAILED' ||
      err.code === 'EMPTY_RESPONSE' ||
      /json/i.test(err.message || '');

    return {
      plan: fallbackPlan,
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing local trend summary. Add VITE_GROQ_API_KEY in .env for AI coaching.'
          : isJsonIssue
          ? null
          : err.message,
    };
  }
}

function buildLocalGrowthPlan(employee, chronologicalReviews) {
  const latest = chronologicalReviews[chronologicalReviews.length - 1];
  const prev =
    chronologicalReviews.length > 1
      ? chronologicalReviews[chronologicalReviews.length - 2]
      : null;

  const dims = [
    { name: 'Output Quality', score: latest.output_quality },
    { name: 'Attendance', score: latest.attendance },
    { name: 'Teamwork', score: latest.teamwork },
  ].sort((a, b) => b.score - a.score);

  const top = dims[0];
  const focus = dims[dims.length - 1];
  const trendNote = prev
    ? latest.output_quality < prev.output_quality ||
      latest.attendance < prev.attendance
      ? 'Recent ratings dipped compared to the prior month, signaling a good moment to rebalance priorities.'
      : 'Scores remained steady or improved compared to the previous check-in cycle.'
    : 'Establishing a clear multi-month baseline from your initial review.';

  return {
    headline: `Build on ${top.name} momentum while strengthening ${focus.name}`,
    strengthsSummary: `${employee.name} demonstrated strongest consistency in ${top.name} (${top.score}/5) in ${latest.review_month}. Manager feedback highlights reliable contributions aligned with the ${employee.role} role.`,
    growthSummary: trendNote,
    actionSteps: [
      {
        title: `Protect focus in ${focus.name}`,
        detail: `Set one measurable habit next month to raise ${focus.name} from ${focus.score}/5 through clearer weekly milestones.`,
      },
      {
        title: 'Share progress in mid-month sync',
        detail:
          'Bring two concrete wins and any emerging blockers to your mid-cycle 1:1 before end-of-month review.',
      },
      {
        title: 'Document reusable learnings',
        detail:
          'Capture key decisions or handoff notes in team docs to amplify your cross-team impact.',
      },
    ],
    oneOnOneTopic:
      'Which recurring task took the most energy last month, and what support would make next month smoother?',
    generatedAt: new Date().toISOString(),
  };
}
