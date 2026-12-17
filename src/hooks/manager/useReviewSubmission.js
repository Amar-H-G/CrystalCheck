import { useState, useEffect, useMemo, useCallback } from 'react';
import { computeReviewAverage } from '../../utils/reviews/scoreUtils';
import { getRecentMonthOptions, formatMonthLong } from '../../utils/common/dateUtils';
import { validateReviewInput } from '../../utils/reviews/validation';

/**
 * Manager-focused hook handling monthly review form state, existing check-in
 * hydration, validation, and Supabase/local upsert submission.
 */
export function useReviewSubmission({
  employees,
  reviews,
  selectedEmployeeId,
  managerName,
  onSubmitReview,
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

  const handleScoreChange = useCallback((key, val) => {
    setScores((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }, []);

  const handleCommentChange = useCallback((nextComment) => {
    setComment(nextComment);
    setErrors((prev) => ({ ...prev, comment: undefined }));
  }, []);

  const handleAcceptPolished = useCallback((polishedText) => {
    setComment(polishedText);
    setAiPolishedComment(polishedText);
    setErrors((prev) => ({ ...prev, comment: undefined }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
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
    },
    [
      selectedEmployee,
      reviewMonth,
      scores,
      comment,
      aiPolishedComment,
      managerName,
      existingReview,
      onSubmitReview,
    ]
  );

  return {
    monthOptions,
    reviewMonth,
    setReviewMonth,
    selectedEmployee,
    existingReview,
    scores,
    comment,
    aiPolishedComment,
    liveAverage,
    errors,
    submitting,
    submitStatus,
    handleScoreChange,
    handleCommentChange,
    handleAcceptPolished,
    handleSubmit,
  };
}
