import { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  TrendingUp,
  HeartHandshake,
} from 'lucide-react';
import { ManagerLoginCard } from '../../components/login/ManagerLoginCard';
import { EmployeeLoginCard } from '../../components/login/EmployeeLoginCard';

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-crystal-50/40 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ManagerLoginCard
            managerProfile={managerProfile}
            onSignInManager={onSignInManager}
          />
          <EmployeeLoginCard
            employees={employees}
            selectedEmpId={selectedEmpId}
            onSelectEmpId={setSelectedEmpId}
            onSignInEmployee={onSignInEmployee}
          />
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-crystal-600" />
            <div>
              <span className="font-semibold text-slate-900 block">
                Bias-Free Polish
              </span>
              Turns rough manager notes into specific, constructive feedback.
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <TrendingUp className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
            <div>
              <span className="font-semibold text-slate-900 block">
                Growth Coaching
              </span>
              Synthesizes multi-month trends into next-month action steps.
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
            <HeartHandshake className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <span className="font-semibold text-slate-900 block">
                Early Care Nudges
              </span>
              Surfaces supportive 1:1 prompts when workload drops appear.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
