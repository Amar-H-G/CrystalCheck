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
