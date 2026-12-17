import { useState, useMemo } from 'react';
import { Search, ArrowUpRight, ClipboardEdit } from 'lucide-react';
import { ScoreBadge } from './ScoreBadge';
import { computeReviewAverage, getInitials } from '../utils/scoreUtils';
import { formatMonthShort } from '../utils/dateUtils';

/**
 * Searchable, department-filterable roster of all 20 Crystal Group team members
 * paired with their most recent check-in scores and quick manager actions.
 */
export function TeamOverviewTable({
  employees,
  departments,
  reviews,
  selectedEmployeeId,
  onSelectForReview,
  onOpenTimeline,
}) {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');

  const latestByEmployee = useMemo(() => {
    const map = {};
    reviews.forEach((rev) => {
      const current = map[rev.employee_id];
      if (!current || rev.review_month > current.review_month) {
        map[rev.employee_id] = rev;
      }
    });
    return map;
  }, [reviews]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const deptMatch = department === 'All' || emp.department === department;
      const queryMatch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q);
      return deptMatch && queryMatch;
    });
  }, [employees, department, search]);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Team Directory &amp; Latest Check-Ins
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Click any team member to load them into the check-in form or view their full timeline.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or role…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-crystal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
          />
        </div>
      </div>

      {/* Department Pills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {departments.map((dept) => {
          const active = department === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartment(dept)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {dept}
            </button>
          );
        })}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200/80">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 pl-4 pr-3">Employee</th>
              <th className="py-3 px-3">Latest Month</th>
              <th className="py-3 px-3">Breakdown (O / A / T)</th>
              <th className="py-3 px-3">Avg</th>
              <th className="py-3 pl-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredEmployees.map((emp) => {
              const latest = latestByEmployee[emp.id];
              const isSelected = emp.id === selectedEmployeeId;
              const avg = latest ? computeReviewAverage(latest) : null;

              return (
                <tr
                  key={emp.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-crystal-50/60' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: emp.avatarColor }}
                      >
                        {getInitials(emp.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">
                          {emp.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {emp.role} · {emp.department}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs font-medium text-slate-600">
                    {latest ? formatMonthShort(latest.review_month) : 'No review yet'}
                  </td>
                  <td className="py-3 px-3">
                    {latest ? (
                      <div className="flex items-center gap-1.5 text-xs tabular-nums text-slate-600">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                          O:{latest.output_quality}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                          A:{latest.attendance}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                          T:{latest.teamwork}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    {avg !== null ? (
                      <ScoreBadge score={avg} size="sm" />
                    ) : (
                      <span className="text-xs text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="py-3 pl-3 pr-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectForReview(emp.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'bg-crystal-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <ClipboardEdit className="h-3 w-3" />
                        Review
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTimeline(emp.id)}
                        title={`View ${emp.name}'s timeline`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (< md) — zero horizontal overflow on 375px */}
      <div className="md:hidden space-y-2.5">
        {filteredEmployees.map((emp) => {
          const latest = latestByEmployee[emp.id];
          const avg = latest ? computeReviewAverage(latest) : null;
          const isSelected = emp.id === selectedEmployeeId;

          return (
            <div
              key={emp.id}
              className={`rounded-xl border p-3.5 ${
                isSelected
                  ? 'border-crystal-300 bg-crystal-50/50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: emp.avatarColor }}
                  >
                    {getInitials(emp.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {emp.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {emp.role}
                    </div>
                  </div>
                </div>
                {avg !== null && <ScoreBadge score={avg} size="sm" />}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  {latest
                    ? `${formatMonthShort(latest.review_month)} · O:${latest.output_quality} A:${latest.attendance} T:${latest.teamwork}`
                    : 'No check-ins yet'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectForReview(emp.id)}
                    className="rounded-lg bg-crystal-600 px-2.5 py-1 text-xs font-medium text-white"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTimeline(emp.id)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    Timeline
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredEmployees.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          No team members match “{search}”.
        </p>
      )}
    </section>
  );
}
