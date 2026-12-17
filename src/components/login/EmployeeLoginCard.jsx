import { UserCheck, ArrowRight } from 'lucide-react';

/**
 * Employee demo persona picker card on the Login screen.
 */
export function EmployeeLoginCard({
  employees,
  selectedEmpId,
  onSelectEmpId,
  onSignInEmployee,
}) {
  const selectedEmp =
    employees.find((e) => e.id === selectedEmpId) || employees[0];

  return (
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
            onChange={(e) => onSelectEmpId(e.target.value)}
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
  );
}
