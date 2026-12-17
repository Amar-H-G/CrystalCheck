import { formatMonthShort } from '../utils/dateUtils';

/**
 * Deterministic multi-month trend & anomaly detector across the 20-person team.
 * Identifies employees who may benefit from a supportive 1:1 check-in:
 *  1. Consecutive drops in Output Quality or Attendance over 2+ periods
 *  2. Sharp single-month drop (>= 2 points) in Output Quality or Attendance
 *  3. "Stretched-thin" divergence: Teamwork >= 4 while Output or Attendance <= 2
 *  4. Sustained low Output Quality (<= 2 across 2+ consecutive months)
 *
 * Separating deterministic detection from Groq LLM synthesis ensures zero
 * hallucinated metrics while letting AI craft empathetic, non-alarmist nudges.
 */
export function detectTeamAnomalies(reviews = [], teamMembers = []) {
  const memberLookup = Object.fromEntries(teamMembers.map((m) => [m.id, m]));
  const byEmployee = new Map();

  reviews.forEach((review) => {
    if (!byEmployee.has(review.employee_id)) {
      byEmployee.set(review.employee_id, []);
    }
    byEmployee.get(review.employee_id).push(review);
  });

  const signals = [];

  byEmployee.forEach((empReviews, employeeId) => {
    if (empReviews.length < 2) return;

    const chronological = [...empReviews].sort((a, b) =>
      a.review_month.localeCompare(b.review_month)
    );
    const latest = chronological[chronological.length - 1];
    const prev = chronological[chronological.length - 2];
    const prev2 = chronological.length >= 3 ? chronological[chronological.length - 3] : null;
    const member = memberLookup[employeeId];

    const reasons = [];
    let severity = 'watch';

    const outputDelta = latest.output_quality - prev.output_quality;
    const attendanceDelta = latest.attendance - prev.attendance;

    // Signal A: Consecutive 2-step decline in Output Quality or Attendance
    const consecutiveOutputDrop =
      prev2 &&
      latest.output_quality < prev.output_quality &&
      prev.output_quality < prev2.output_quality;
    const consecutiveAttendanceDrop =
      prev2 &&
      latest.attendance < prev.attendance &&
      prev.attendance < prev2.attendance;

    if (consecutiveOutputDrop || consecutiveAttendanceDrop) {
      severity = 'attention';
      const dims = [];
      if (consecutiveOutputDrop) {
        dims.push(`Output Quality (${prev2.output_quality} → ${prev.output_quality} → ${latest.output_quality})`);
      }
      if (consecutiveAttendanceDrop) {
        dims.push(`Attendance (${prev2.attendance} → ${prev.attendance} → ${latest.attendance})`);
      }
      reasons.push(`Consecutive multi-month decline in ${dims.join(' and ')}`);
    }

    // Signal B: Sharp single-month drop (>= 2 points)
    if (outputDelta <= -2 || attendanceDelta <= -2) {
      severity = 'attention';
      if (outputDelta <= -2) {
        reasons.push(
          `Sharp Output Quality drop from ${prev.output_quality} to ${latest.output_quality} in ${formatMonthShort(
            latest.review_month
          )}`
        );
      }
      if (attendanceDelta <= -2) {
        reasons.push(
          `Sharp Attendance dip from ${prev.attendance} to ${latest.attendance} in ${formatMonthShort(
            latest.review_month
          )}`
        );
      }
    }

    // Signal C: High Teamwork + Low Output/Attendance (classic overload / quiet burnout)
    if (
      latest.teamwork >= 4 &&
      (latest.output_quality <= 2 || latest.attendance <= 2)
    ) {
      if (latest.output_quality <= 2 && latest.attendance <= 2) {
        severity = 'attention';
      }
      reasons.push(
        `High Teamwork (${latest.teamwork}/5) paired with low Output (${latest.output_quality}/5) or Attendance (${latest.attendance}/5) — possible overload from helping peers`
      );
    }

    // Signal D: Sustained low Output Quality (<= 2 for two consecutive months)
    if (latest.output_quality <= 2 && prev.output_quality <= 2) {
      reasons.push(
        `Sustained low Output Quality (${prev.output_quality}/5 → ${latest.output_quality}/5) across recent months — may need clearer scoping or pairing`
      );
    }

    if (reasons.length === 0) return;

    const recentSlice = chronological.slice(-3).map((r) => ({
      month: r.review_month,
      monthLabel: formatMonthShort(r.review_month),
      output_quality: r.output_quality,
      attendance: r.attendance,
      teamwork: r.teamwork,
      comment: r.comment,
    }));

    signals.push({
      employeeId,
      employeeName: member?.name || latest.employee_name,
      employeeRole: member?.role || latest.employee_role,
      department: member?.department || 'Team',
      avatarColor: member?.avatarColor || '#0c91e6',
      severity,
      latestMonth: latest.review_month,
      latestScores: {
        output_quality: latest.output_quality,
        attendance: latest.attendance,
        teamwork: latest.teamwork,
      },
      reasons,
      recentMonths: recentSlice,
      defaultNudge: buildFallbackNudge({
        employeeName: member?.name || latest.employee_name,
        latest,
        reasons,
      }),
    });
  });

  // Sort highest priority ('attention') first, then alphabetically
  return signals.sort((a, b) => {
    if (a.severity !== b.severity) {
      return a.severity === 'attention' ? -1 : 1;
    }
    return a.employeeName.localeCompare(b.employeeName);
  });
}

function buildFallbackNudge({ employeeName, latest, reasons }) {
  const firstName = (employeeName || 'Team member').split(' ')[0];
  if (latest.teamwork >= 4 && (latest.output_quality <= 2 || latest.attendance <= 2)) {
    return {
      nudgeTitle: 'Check workload & recovery balance',
      supportiveMessage: `${firstName} continues to show strong care for teammates (${latest.teamwork}/5 Teamwork), while recent Output and Attendance scores dipped. Consider opening a supportive 1:1 to review competing priorities or hidden support load.`,
      suggestedQuestion: `"You've been stepping up a lot to help the team lately—how is your current workload feeling, and what can we take off your plate this month?"`,
    };
  }

  return {
    nudgeTitle: 'Schedule a supportive 1:1 check-in',
    supportiveMessage: `${reasons[0]}. A low-pressure check-in can help uncover blockers, clarify expectations, or offer targeted pairing.`,
    suggestedQuestion: `"Looking back at the last couple of weeks, where did things feel hardest or most unclear, and how can I best support you?"`,
  };
}
