import { useState, useEffect } from 'react';
import { Sparkles, Check, X, AlertCircle, Wand2 } from 'lucide-react';
import { polishManagerReview } from '../services/groqService';

/**
 * AI Feature 1: Manager's Review Assistant
 * Rewrites rough, brief, or blunt notes into constructive, specific, bias-free
 * feedback aligned with the 1–5 scores. Lets the manager preview, edit, or accept.
 */
export function AiFeedbackAssistant({
  employeeName,
  employeeRole,
  reviewMonth,
  scores,
  draftComment,
  onAcceptPolished,
  groqConfigured,
}) {
  const [loading, setLoading] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [improvements, setImprovements] = useState([]);
  const [notice, setNotice] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Reset preview if manager switches employee or review month
  useEffect(() => {
    setIsOpen(false);
    setPreviewText('');
    setImprovements([]);
    setNotice(null);
  }, [employeeName, reviewMonth]);

  const handlePolish = async () => {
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
  };

  const handleAccept = () => {
    if (!previewText.trim()) return;
    onAcceptPolished(previewText.trim());
    setIsOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Write rough bullets or blunt notes—AI aligns tone to your 1–5 ratings.
        </p>
        <button
          type="button"
          disabled={loading}
          onClick={handlePolish}
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 transition-colors"
        >
          <Sparkles className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading
            ? 'Polishing feedback…'
            : groqConfigured
            ? 'Polish with Groq AI'
            : 'Draft Constructive Feedback'}
        </button>
      </div>

      {isOpen && (
        <div className="rounded-xl border border-indigo-200/90 bg-gradient-to-b from-indigo-50/70 to-white p-3.5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
              <Wand2 className="h-3.5 w-3.5 text-indigo-600" />
              <span>AI-Polished Feedback Preview (editable)</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close AI preview"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {notice && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200/80 px-2.5 py-2 text-xs text-amber-800">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
              <span>{notice}</span>
            </div>
          )}

          <textarea
            rows={3}
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Editable AI-polished feedback"
          />

          {improvements.length > 0 && (
            <ul className="space-y-1">
              {improvements.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-1.5 text-[11px] text-indigo-700"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Keep Original
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              Use Polished Feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
