import {
  Sparkles,
  Users,
  UserCheck,
  LogOut,
  Database,
  HardDrive,
} from 'lucide-react';
import { getInitials } from '../utils/scoreUtils';

/**
 * Top application bar with role switcher, employee demo selector, and storage badge.
 */
export function Navbar({
  role,
  managerProfile,
  employees,
  activeEmployee,
  onSwitchRole,
  onSelectEmployee,
  onSignOut,
  dataSource,
  groqConfigured,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-crystal-600 to-indigo-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 truncate">
                  Crystal People
                </span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                  Lite
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                Monthly Performance Check-Ins · 20-Person Team
              </p>
            </div>
          </div>

          {/* Center Role Segmented Control */}
          <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/60">
            <button
              type="button"
              onClick={() => onSwitchRole('manager')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                role === 'manager'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5 text-crystal-600" />
              <span>Manager</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchRole('employee')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                role === 'employee'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
              <span>Employee</span>
            </button>
          </div>

          {/* Right Context & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Environment status indicators (compact on mobile) */}
            <div className="hidden lg:flex items-center gap-2">
              <span
                title={
                  dataSource === 'supabase'
                    ? 'Connected to Supabase PostgreSQL'
                    : 'Running on Local Demo Storage (add Supabase keys in .env for cloud persistence)'
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  dataSource === 'supabase'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                    : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                }`}
              >
                {dataSource === 'supabase' ? (
                  <Database className="h-3 w-3" />
                ) : (
                  <HardDrive className="h-3 w-3" />
                )}
                {dataSource === 'supabase' ? 'Supabase Live' : 'Local Demo'}
              </span>

              <span
                title={
                  groqConfigured
                    ? 'Groq AI API connected'
                    : 'Groq AI key missing — using smart local fallbacks'
                }
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                  groqConfigured
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {groqConfigured ? 'Groq AI On' : 'AI Fallback'}
              </span>
            </div>

            {/* Active Persona Badge / Employee Switcher */}
            {role === 'employee' ? (
              <div className="flex items-center gap-2">
                <label htmlFor="nav-employee-select" className="sr-only">
                  Switch active employee
                </label>
                <select
                  id="nav-employee-select"
                  value={activeEmployee?.id || ''}
                  onChange={(e) => onSelectEmployee(e.target.value)}
                  className="max-w-[165px] sm:max-w-[210px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-800 shadow-sm focus:border-crystal-500 focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} · {emp.department}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-crystal-600 text-[11px] font-bold text-white">
                  {getInitials(managerProfile.name)}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-slate-800">
                    {managerProfile.name}
                  </div>
                  <div className="text-[10px] text-slate-500">Manager</div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onSignOut}
              title="Switch user / back to login screen"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Switch User</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
