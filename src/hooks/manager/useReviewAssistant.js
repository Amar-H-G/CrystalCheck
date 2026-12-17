import { useState, useEffect, useCallback } from 'react';
import { polishManagerReview } from '../../services/ai/reviewAssistantService';

/**
 * Manager-focused hook controlling the Groq AI feedback polishing assistant.
 */
export function useReviewAssistant({
  employeeName,
  employeeRole,
  reviewMonth,
  scores,
  draftComment,
  onAcceptPolished,
}) {
  const [loading, setLoading] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [improvements, setImprovements] = useState([]);
  const [notice, setNotice] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
    setPreviewText('');
    setImprovements([]);
    setNotice(null);
  }, [employeeName, reviewMonth]);

  const polishDraft = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    const result = await polishManagerReview({
      employeeName,
      employeeRole,
      reviewMonth,
      scores,
      draftComment,
    });

    setPreviewText(result.polishedComment);
    setImprovements(result.improvements || []);
    setNotice(result.error);
    setIsOpen(true);
    setLoading(false);
  }, [employeeName, employeeRole, reviewMonth, scores, draftComment]);

  const acceptPreview = useCallback(() => {
    if (!previewText.trim()) return;
    onAcceptPolished(previewText.trim());
    setIsOpen(false);
  }, [previewText, onAcceptPolished]);

  const closePreview = useCallback(() => {
    setIsOpen(false);
  }, []);

  return {
    loading,
    isOpen,
    previewText,
    setPreviewText,
    improvements,
    notice,
    polishDraft,
    acceptPreview,
    closePreview,
  };
}
