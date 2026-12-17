const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';

function getGroqConfig() {
  const apiKey = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
  const model = (import.meta.env.VITE_GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  const isConfigured =
    Boolean(apiKey) &&
    apiKey.length > 12 &&
    !apiKey.includes('your_groq_api_key');

  return { apiKey, model, isConfigured };
}

export function isGroqConfigured() {
  return getGroqConfig().isConfigured;
}

/**
 * Shared Groq Chat Completions client with clean error normalization.
 */
async function callGroqChat({ messages, temperature = 0.4, maxTokens = 700, jsonMode = false }) {
  const { apiKey, model, isConfigured } = getGroqConfig();
  if (!isConfigured) {
    const err = new Error('GROQ_NOT_CONFIGURED');
    err.code = 'GROQ_NOT_CONFIGURED';
    throw err;
  }

  const body = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  let response;
  try {
    response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    const netErr = new Error('Network error reaching Groq API. Check your connection.');
    netErr.code = 'NETWORK_ERROR';
    throw netErr;
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || '';
    } catch {
      detail = response.statusText;
    }

    if (response.status === 401) {
      const authErr = new Error('Invalid Groq API key. Verify VITE_GROQ_API_KEY in .env.');
      authErr.code = 'INVALID_KEY';
      throw authErr;
    }
    if (response.status === 429) {
      const rateErr = new Error('Groq rate limit reached. Please wait a moment and retry.');
      rateErr.code = 'RATE_LIMIT';
      throw rateErr;
    }
    const apiErr = new Error(detail || `Groq API request failed (${response.status}).`);
    apiErr.code = 'API_ERROR';
    throw apiErr;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned an empty response.');
  }
  return content.trim();
}

function safeParseJson(rawText) {
  try {
    return JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Could not parse structured AI response.');
  }
}

/**
 * AI Feature 1: Manager's Review Assistant
 * Rewrites rough, brief, or overly blunt manager drafts into constructive,
 * specific, actionable, and bias-free feedback aligned with the 1-5 scores.
 */
export async function polishManagerReview({
  employeeName,
  employeeRole,
  reviewMonth,
  scores,
  draftComment,
}) {
  const trimmedDraft = (draftComment || '').trim();
  const fallbackDraft = buildLocalPolishedDraft({ employeeName, scores, draftComment: trimmedDraft });

  try {
    const content = await callGroqChat({
      temperature: 0.35,
      maxTokens: 450,
      jsonMode: true,
      messages: [
        {
          role: 'system',
          content:
            'You are an experienced, empathetic engineering and people leadership coach at Crystal Group. ' +
            'Rewrite a manager\'s rough monthly check-in note into constructive, specific, actionable, and bias-free feedback. ' +
            'Rules: (1) Stay strictly grounded in the manager\'s draft and the 1-5 scores; never invent projects or events not mentioned. ' +
            '(2) Use clear, respectful, growth-oriented language without vague clichés or personal bias. ' +
            '(3) Ensure tone matches the scores accurately (e.g., celebrate strengths if 4-5, address gaps constructively with a concrete next step if 1-3). ' +
            '(4) Keep the polished comment concise (2-4 sentences). ' +
            'Respond strictly as JSON with keys: "polishedComment" (string) and "improvements" (array of 2 short strings explaining what was refined).',
        },
        {
          role: 'user',
          content: JSON.stringify({
            employeeName,
            employeeRole,
            reviewMonth,
            scores_out_of_5: {
              output_quality: scores.outputQuality,
              attendance: scores.attendance,
              teamwork: scores.teamwork,
            },
            manager_rough_draft: trimmedDraft || '(No draft provided yet — generate a concise starter aligned to the scores.)',
          }),
        },
      ],
    });

    const parsed = safeParseJson(content);
    if (!parsed.polishedComment) {
      throw new Error('Missing polishedComment field.');
    }

    return {
      polishedComment: parsed.polishedComment.trim(),
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
      usedFallback: false,
      error: null,
    };
  } catch (err) {
    return {
      polishedComment: fallbackDraft,
      improvements: [
        'Structured around observed ratings with constructive framing',
        'Added actionable next-month focus prompt',
      ],
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing local structured draft preview. Add VITE_GROQ_API_KEY in .env for live AI.'
          : err.message,
    };
  }
}

/**
 * AI Feature 2: Employee Growth & Action Plan
 * Analyzes an employee's historical monthly scores and manager feedback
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
    return {
      plan: fallbackPlan,
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing local trend summary. Add VITE_GROQ_API_KEY in .env for AI coaching.'
          : err.message,
    };
  }
}

/**
 * AI Feature 3: Anomaly / Burnout Alert Synthesizer (Manager View)
 * Turns deterministic multi-month anomaly signals into empathetic,
 * non-alarmist 1:1 check-in nudges for the manager.
 */
export async function synthesizeBurnoutNudges(signals = []) {
  if (!signals.length) {
    return { nudgesByEmployeeId: {}, usedFallback: false, error: null };
  }

  const fallbackMap = Object.fromEntries(
    signals.map((s) => [s.employeeId, s.defaultNudge])
  );

  try {
    const compactSignals = signals.map((s) => ({
      employeeId: s.employeeId,
      name: s.employeeName,
      role: s.employeeRole,
      reasons: s.reasons,
      recentMonths: s.recentMonths.map((m) => ({
        month: m.month,
        output: m.output_quality,
        attendance: m.attendance,
        teamwork: m.teamwork,
        comment: m.comment,
      })),
    }));

    const content = await callGroqChat({
      temperature: 0.35,
      maxTokens: 800,
      jsonMode: true,
      messages: [
        {
          role: 'system',
          content:
            'You are an organizational psychologist assisting an engineering/team manager at Crystal Group. ' +
            'Given detected multi-month performance/attendance anomaly signals, craft empathetic, non-alarmist, supportive 1:1 check-in nudges. ' +
            'Never diagnose medical burnout or make punitive assumptions—focus on workload balance, clarity, blockers, and care. ' +
            'Return strict JSON with key "nudges", an object keyed by employeeId where each value has: ' +
            '"nudgeTitle" (3-6 words), "supportiveMessage" (2 concise sentences referencing observed pattern), and "suggestedQuestion" (1 open, caring 1:1 starter question).',
        },
        {
          role: 'user',
          content: JSON.stringify({ flagged_employees: compactSignals }),
        },
      ],
    });

    const parsed = safeParseJson(content);
    const aiNudges = parsed?.nudges || {};
    const merged = { ...fallbackMap };
    Object.keys(aiNudges).forEach((empId) => {
      if (aiNudges[empId]?.supportiveMessage) {
        merged[empId] = aiNudges[empId];
      }
    });

    return {
      nudgesByEmployeeId: merged,
      usedFallback: false,
      error: null,
    };
  } catch (err) {
    return {
      nudgesByEmployeeId: fallbackMap,
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing rule-based supportive nudges. Add VITE_GROQ_API_KEY in .env for AI synthesis.'
          : err.message,
    };
  }
}

// -----------------------------------------------------------------------------
// Local deterministic fallbacks when Groq API key is absent or rate-limited
// -----------------------------------------------------------------------------

function buildLocalPolishedDraft({ employeeName, scores, draftComment }) {
  const firstName = (employeeName || 'the team member').split(' ')[0];
  const avg = ((scores.outputQuality + scores.attendance + scores.teamwork) / 3).toFixed(1);

  if (!draftComment) {
    return `${firstName} averaged ${avg}/5 this month (Output Quality ${scores.outputQuality}/5, Attendance ${scores.attendance}/5, Teamwork ${scores.teamwork}/5). Let's align in our next check-in on key wins from this cycle and one concrete focus area for next month.`;
  }

  const normalized = draftComment.replace(/\s+/g, ' ').trim();
  const capped = normalized.charAt(0).toUpperCase() + normalized.slice(1);
  const withPeriod = /[.!?]$/.test(capped) ? capped : `${capped}.`;

  if (scores.outputQuality <= 2 || scores.attendance <= 2) {
    return `${withPeriod} To support ${firstName} next month, let's clarify sprint priorities early and identify any workload or scheduling blockers during our 1:1.`;
  }
  return `${withPeriod} Looking ahead, maintaining this momentum while targeting one stretch goal in our upcoming cycle will build further impact.`;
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
    ? latest.output_quality < prev.output_quality || latest.attendance < prev.attendance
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
        detail: 'Bring two concrete wins and any emerging blockers to your mid-cycle 1:1 before end-of-month review.',
      },
      {
        title: 'Document reusable learnings',
        detail: 'Capture key decisions or handoff notes in team docs to amplify your cross-team impact.',
      },
    ],
    oneOnOneTopic: `Which recurring task took the most energy last month, and what support would make next month smoother?`,
    generatedAt: new Date().toISOString(),
  };
}
