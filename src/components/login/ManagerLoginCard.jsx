import { Users, ArrowRight } from 'lucide-react';
import { getInitials } from '../../utils/reviews/scoreUtils';

/**
 * Manager demo sign-in card on the Login screen.
 */
export function ManagerLoginCard({ managerProfile, onSignInManager }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-card hover:border-crystal-300 transition-colors">
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crystal-50 text-crystal-700 border border-crystal-200/80">
            <Users className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            Full Team Access
          </span>
        </div>

        <h2 className="text-lg font-bold text-slate-900">Manager View</h2>
        <p className="mt-1 text-sm text-slate-600">
          Score any of the 20 team members across Output Quality, Attendance, and Teamwork, polish rough notes with Groq AI, and review supportive burnout nudges.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-crystal-600 text-xs font-bold text-white">
            {getInitials(managerProfile.name)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">
              {managerProfile.name}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {managerProfile.role}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignInManager}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crystal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-crystal-700 transition-colors"
      >
        <span>Enter Manager Dashboard</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
