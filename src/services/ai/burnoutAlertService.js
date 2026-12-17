import { callGroqChat, safeParseJson } from './groqClient';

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
      maxTokens: 1100,
      jsonMode: true,
      messages: [
        {
          role: 'system',
          content:
            'You are an organizational psychologist assisting an engineering/team manager at Crystal Group. ' +
            'Given detected multi-month performance/attendance anomaly signals, craft empathetic, non-alarmist, supportive 1:1 check-in nudges. ' +
            'Never diagnose medical burnout or make punitive assumptions—focus on workload balance, clarity, blockers, and care. ' +
            'Respond ONLY with a valid JSON object having key "nudges", mapped by employeeId where each entry has: ' +
            '"nudgeTitle" (3-6 words), "supportiveMessage" (2 concise sentences referencing observed pattern), and "suggestedQuestion" (1 open, caring 1:1 starter question).',
        },
        {
          role: 'user',
          content: JSON.stringify({ flagged_employees: compactSignals }),
        },
      ],
    });

    const parsed = safeParseJson(content);
    const aiNudges = parsed?.nudges && typeof parsed.nudges === 'object' ? parsed.nudges : {};
    const merged = { ...fallbackMap };
    let aiMatchedCount = 0;

    Object.keys(aiNudges).forEach((empId) => {
      const candidate = aiNudges[empId];
      if (candidate && typeof candidate.supportiveMessage === 'string' && candidate.supportiveMessage.trim()) {
        merged[empId] = {
          nudgeTitle: candidate.nudgeTitle || fallbackMap[empId]?.nudgeTitle || 'Supportive 1:1 check-in',
          supportiveMessage: candidate.supportiveMessage.trim(),
          suggestedQuestion: candidate.suggestedQuestion || fallbackMap[empId]?.suggestedQuestion || '',
        };
        aiMatchedCount += 1;
      }
    });

    return {
      nudgesByEmployeeId: merged,
      usedFallback: aiMatchedCount === 0,
      error: null,
    };
  } catch (err) {
    const isJsonOrFormatIssue =
      err.code === 'JSON_GENERATION_FAILED' ||
      err.code === 'JSON_PARSE_FAILED' ||
      err.code === 'EMPTY_RESPONSE' ||
      /json/i.test(err.message || '');

    return {
      nudgesByEmployeeId: fallbackMap,
      usedFallback: true,
      error:
        err.code === 'GROQ_NOT_CONFIGURED'
          ? 'Groq API key not set — showing rule-based supportive nudges. Add VITE_GROQ_API_KEY in .env for AI synthesis.'
          : isJsonOrFormatIssue
          ? null
          : err.message,
    };
  }
}
