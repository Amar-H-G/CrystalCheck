import { useState, useEffect, useMemo, useCallback } from 'react';
import { isGroqConfigured } from '../../services/ai/groqClient';
import { detectTeamAnomalies } from '../../services/ai/anomalyDetector';
import { synthesizeBurnoutNudges } from '../../services/ai/burnoutAlertService';

/**
 * Manager-focused hook running deterministic multi-month anomaly detection
 * paired with Groq AI synthesis for empathetic 1:1 check-in nudges.
 */
export function useBurnoutAlerts({ reviews, employees }) {
  const groqConfigured = isGroqConfigured();

  const anomalySignals = useMemo(
    () => detectTeamAnomalies(reviews, employees),
    [reviews, employees]
  );

  const [nudgesByEmployeeId, setNudgesByEmployeeId] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState(null);

  const signalsSignature = useMemo(
    () =>
      anomalySignals
        .map(
          (s) =>
            `${s.employeeId}:${s.latestMonth}:${s.latestScores.output_quality}${s.latestScores.attendance}${s.latestScores.teamwork}`
        )
        .join('|'),
    [anomalySignals]
  );

  const runAnalysis = useCallback(async () => {
    if (!anomalySignals.length) {
      setNudgesByEmployeeId({});
      setError(null);
      setLastAnalyzedAt(new Date().toISOString());
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await synthesizeBurnoutNudges(anomalySignals);
      setNudgesByEmployeeId(result.nudgesByEmployeeId);
      setUsedFallback(result.usedFallback);
      setError(result.error);
      setLastAnalyzedAt(new Date().toISOString());
    } catch (err) {
      setError(err.message || 'Unable to run anomaly analysis.');
    } finally {
      setLoading(false);
    }
  }, [anomalySignals]);

  useEffect(() => {
    if (!anomalySignals.length) {
      setNudgesByEmployeeId({});
      return;
    }

    const defaults = Object.fromEntries(
      anomalySignals.map((s) => [s.employeeId, s.defaultNudge])
    );
    setNudgesByEmployeeId(defaults);

    if (groqConfigured) {
      runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signalsSignature, groqConfigured]);

  return {
    groqConfigured,
    anomalySignals,
    nudgesByEmployeeId,
    loading,
    error,
    usedFallback,
    lastAnalyzedAt,
    runAnalysis,
  };
}
