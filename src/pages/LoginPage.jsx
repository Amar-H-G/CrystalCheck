import { useState } from 'react';
import {
  Sparkles,
  Users,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  HeartHandshake,
} from 'lucide-react';
import { getInitials } from '../utils/scoreUtils';

/**
 * Fast, frictionless role-switcher login screen with pre-configured demo personas.
 */
export function LoginPage({
  managerProfile,
  employees,
  defaultEmployeeId,
  onSignInManager,
  onSignInEmployee,
}) {
  const [selectedEmpId, setSelectedEmpId] = useState(
    defaultEmployeeId || employees[0]?.id || 'emp-01'
  );

  const selectedEmp =
    employees.find((e) => e.id === selectedEmpId) || employees[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-crystal-50/40 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-crystal-600 to-indigo-600 text-white shadow-elevated">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-crystal-200 bg-crystal-50 px-3 py-1 text-xs font-semibold text-crystal-800 mb-3">
            Crystal Group · Internal Performance Workspace
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Crystal People <span className="text-crystal-600">(Lite)</span>
          </h1>
          <p className="mt-2.5 mx-auto max-w-2xl text-sm sm:text-base text-slate-600">
            Thoughtful monthly check-ins for our 20-person team—combining structured 1–5 scoring, constructive AI feedback coaching, and supportive growth insights.
          </p>
        </div>

        {/* Role Entry Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Manager Card */}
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

          {/* Employee Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-card hover:border-indigo-300 transition-colors">
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  <UserCheck className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  Personal Timeline
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">Employee View</h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore your chronological monthly scores, read manager feedback, and review your personalized AI Growth &amp; Action Plan.
              </p>

              <div className="mt-5">
                <label
                  htmlFor="login-employee-select"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
                >
                  Select Team Member Persona
                </label>
                <select
                  id="login-employee-select"
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.role} ({emp.department})
                    </option>
                  ))}
                </select>
                {selectedEmp && (
                  <p className="mt-2 text-xs text-slate-500">
                    Tip: Try <span className="font-semibold text-slate-700">Aarav Sharma</span> (overload recovery trend) or{' '}
                    <span className="font-semibold text-slate-700">Elena Rostova</span> (steady upward growth).
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSignInEmployee(selectedEmpId)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors"
            >
              <span>View {selectedEmp?.name.split(' ')[0]}’s Timeline</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* AI Capabilities Footer */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-crystal-600" />
            <div>
              <span className="font-semibold text-slate-900 block">Bias-Free Polish</span>
              Turns rough manager notes into specific, constructive feedback.
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <TrendingUp className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
            <div>
              <span className="font-semibold text-slate-900 block">Growth Coaching</span>
              Synthesizes multi-month trends into next-month action steps.
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <HeartHandshake className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <span className="font-semibold text-slate-900 block">Early Care Nudges</span>
              Surfaces supportive 1:1 prompts when workload drops appear.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
