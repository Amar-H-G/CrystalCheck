import { useState, useEffect, useMemo } from 'react';
import { Send, CheckCircle2, AlertCircle, Calendar, User } from 'lucide-react';
import { ScoreSelector } from './ScoreSelector';
import { ScoreBadge } from './ScoreBadge';
import { AiFeedbackAssistant } from './AiFeedbackAssistant';
import { SCORE_DIMENSIONS, computeReviewAverage } from '../utils/scoreUtils';
import { getRecentMonthOptions, formatMonthLong } from '../utils/dateUtils';
import { validateReviewInput } from '../utils/validation';

/**
 * Manager Check-In Form for scoring Output Quality, Attendance, and Teamwork (1–5)
 * with integrated Groq AI feedback polishing and immediate Supabase persistence.
 */
export function ReviewForm({
  employees,
  reviews,
  selectedEmployeeId,
  onSelectEmployeeId,
  onSubmitReview,
  managerName,
  groqConfigured,
}) {
  const monthOptions = useMemo(() => getRecentMonthOptions(8), []);
  const [reviewMonth, setReviewMonth] = useState(monthOptions[0].value);
  const [scores, setScores] = useState({
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
  });
  const [comment, setComment] = useState('');
  const [aiPolishedComment, setAiPolishedComment] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId) || employees[0],
    [employees, selectedEmployeeId]
  );

  const existingReview = useMemo(
    () =>
      reviews.find(
        (r) =>
          r.employee_id === selectedEmployee?.id &&
          r.review_month === reviewMonth
      ) || null,
    [reviews, selectedEmployee, reviewMonth]
  );

  // Sync form fields when switching employee or month
  useEffect(() => {
    setErrors({});
    setSubmitStatus(null);

    if (existingReview) {
      setScores({
        output_quality: existingReview.output_quality,
        attendance: existingReview.attendance,
        teamwork: existingReview.teamwork,
      });
      setComment(existingReview.comment || '');
      setAiPolishedComment(existingReview.ai_polished_comment || null);
    } else {
      setScores({
        output_quality: 4,
        attendance: 4,
        teamwork: 4,
      });
      setComment('');
      setAiPolishedComment(null);
    }
  }, [existingReview, selectedEmployee?.id, reviewMonth]);

  const liveAverage = computeReviewAverage(scores);

  const handleScoreChange = (key, val) => {
    setScores((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleAcceptPolished = (polishedText) => {
    setComment(polishedText);
    setAiPolishedComment(polishedText);
    setErrors((prev) => ({ ...prev, comment: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    const validation = validateReviewInput({
      employeeId: selectedEmployee?.id,
      reviewMonth,
      outputQuality: scores.output_quality,
      attendance: scores.attendance,
      teamwork: scores.teamwork,
      comment,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        employee_role: selectedEmployee.role,
        review_month: reviewMonth,
        output_quality: scores.output_quality,
        attendance: scores.attendance,
        teamwork: scores.teamwork,
        comment,
        ai_polished_comment: aiPolishedComment,
        reviewer_name: `${managerName} (Manager)`,
      });

      setSubmitStatus({
        type: 'success',
        message: `${
          existingReview ? 'Updated' : 'Saved'
        } ${formatMonthLong(reviewMonth)} check-in for ${selectedEmployee.name}.`,
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        message: err.message || 'Could not save review. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 mb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Log Monthly Check-In
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Score 1–5 across three core dimensions and capture constructive feedback.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Avg:</span>
          <ScoreBadge score={liveAverage} showDescriptor size="md" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Employee & Month Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="review-employee"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5"
            >
              <User className="h-3.5 w-3.5 text-slate-400" />
              Team Member
            </label>
            <select
              id="review-employee"
              value={selectedEmployee?.id || ''}
              onChange={(e) => onSelectEmployeeId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 shadow-sm focus:border-crystal-500 focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} — {emp.role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="review-month"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Review Month
            </label>
            <select
              id="review-month"
              value={reviewMonth}
              onChange={(e) => setReviewMonth(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 shadow-sm focus:border-crystal-500 focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
            >
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {existingReview && (
          <div className="rounded-xl bg-sky-50/80 border border-sky-200/80 px-3.5 py-2 text-xs text-sky-900">
            Editing existing <span className="font-semibold">{formatMonthLong(reviewMonth)}</span> check-in for{' '}
            <span className="font-semibold">{selectedEmployee?.name}</span>. Submitting updates the saved row.
          </div>
        )}

        {/* 3 Scoring Dimensions */}
        <div className="space-y-3">
          {SCORE_DIMENSIONS.map((dim) => (
            <ScoreSelector
              key={dim.key}
              label={dim.label}
              description={dim.description}
              value={scores[dim.key]}
              onChange={(val) => handleScoreChange(dim.key, val)}
              error={errors[dim.key]}
            />
          ))}
        </div>

        {/* Review Comment + Groq AI Polish Assistant */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="review-comment"
              className="text-sm font-semibold text-slate-800"
            >
              Manager Feedback & Notes
            </label>
            {aiPolishedComment && comment === aiPolishedComment && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 border border-indigo-200/70">
                AI-Polished Applied
              </span>
            )}
          </div>

          <textarea
            id="review-comment"
            rows={4}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setErrors((prev) => ({ ...prev, comment: undefined }));
            }}
            placeholder={`e.g. "Shipped the API refactor fast and helped peers, though missed 2 standups and seemed tired..."`}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.comment
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-crystal-500 focus:ring-crystal-500/20'
            }`}
          />
          {errors.comment && (
            <p className="text-xs text-rose-600">{errors.comment}</p>
          )}

          <AiFeedbackAssistant
            employeeName={selectedEmployee?.name || ''}
            employeeRole={selectedEmployee?.role || ''}
            reviewMonth={reviewMonth}
            scores={{
              outputQuality: scores.output_quality,
              attendance: scores.attendance,
              teamwork: scores.teamwork,
            }}
            draftComment={comment}
            onAcceptPolished={handleAcceptPolished}
            groqConfigured={groqConfigured}
          />
        </div>

        {/* Submission Feedback */}
        {submitStatus && (
          <div
            className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm ${
              submitStatus.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {submitStatus.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
            )}
            <span>{submitStatus.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crystal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-crystal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 disabled:opacity-60 transition-colors"
        >
          <Send className="h-4 w-4" />
          {submitting
            ? 'Saving Check-In…'
            : existingReview
            ? 'Update Monthly Check-In'
            : 'Submit Monthly Check-In'}
        </button>
      </form>
    </section>
  );
}
