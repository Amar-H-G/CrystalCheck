import { callGroqChat, safeParseJson } from './groqClient';

/**
 * AI Feature 1: Manager's Review Assistant
 * Rewrites rough, brief, or blunt notes into constructive, specific,
 * actionable, and bias-free feedback aligned with the 1–5 scores.
 */
export async function polishManagerReview({
  employeeName,
  employeeRole,
  reviewMonth,
  scores,
  draftComment,
}) {
  const trimmedDraft = (draftComment || '').trim();
  const fallbackDraft = buildLocalPolishedDraft({
    employeeName,
    scores,
    draftComment: trimmedDraft,
  });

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
            manager_rough_draft:
              trimmedDraft ||
              '(No draft provided yet — generate a concise starter aligned to the scores.)',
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
      improvements: Array.isArray(parsed.improvements)
        ? parsed.improvements.slice(0, 3)
        : [],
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
      polishedComment: fallbackDraft,
      improvements: [
        'Structured around observed ratings with constructive framing',
        'Added actionable next-month focus prompt',
      ],
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing local structured draft preview. Add VITE_GROQ_API_KEY in .env for live AI.'
          : isJsonIssue
          ? null
          : err.message,
    };
  }
}

function buildLocalPolishedDraft({ employeeName, scores, draftComment }) {
  const firstName = (employeeName || 'the team member').split(' ')[0];
  const avg = (
    (scores.outputQuality + scores.attendance + scores.teamwork) /
    3
  ).toFixed(1);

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
