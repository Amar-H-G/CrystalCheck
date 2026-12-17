import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ArrowUpRight,
  ClipboardEdit,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ScoreBadge } from '../common/ScoreBadge';
import { computeReviewAverage, getInitials } from '../../utils/reviews/scoreUtils';
import { formatMonthShort } from '../../utils/common/dateUtils';

const PAGE_SIZE_OPTIONS = [6, 10, 20];

/**
 * Searchable, department-filterable, paginated roster of all 20 Crystal Group
 * team members paired with their most recent check-in scores and quick actions.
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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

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

  // Reset pagination to page 1 when search, department, or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, department, pageSize]);

  const totalItems = filteredEmployees.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * pageSize;
  const paginatedEmployees = useMemo(
    () => filteredEmployees.slice(startIndex, startIndex + pageSize),
    [filteredEmployees, startIndex, pageSize]
  );

  const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + pageSize, totalItems);
  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages]
  );

  return (
    <section className="saas-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Team Directory &amp; Latest Check-Ins
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Click any team member to load them into the check-in form or view their full timeline.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, role, or department…"
            className="saas-input w-full bg-slate-50/70 pl-9 pr-3 py-2 placeholder:text-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Department Filters + Page Size */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {departments.map((dept) => {
            const active = department === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartment(dept)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <label htmlFor="team-page-size" className="whitespace-nowrap font-medium">
            Rows per page
          </label>
          <select
            id="team-page-size"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums shadow-sm focus:border-crystal-500 focus:outline-none focus:ring-2 focus:ring-crystal-500/20"
          >
            {PAGE_SIZE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop & Tablet Table (md+) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 pl-4 pr-3">Employee</th>
              <th className="py-3 px-3 whitespace-nowrap">Latest Month</th>
              <th className="py-3 px-3 whitespace-nowrap">Breakdown (O / A / T)</th>
              <th className="py-3 px-3">Avg</th>
              <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {paginatedEmployees.map((emp) => {
              const latest = latestByEmployee[emp.id];
              const isSelected = emp.id === selectedEmployeeId;
              const avg = latest ? computeReviewAverage(latest) : null;

              return (
                <tr
                  key={emp.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-crystal-50/60' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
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
                  <td className="py-3.5 px-3 text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums">
                    {latest ? formatMonthShort(latest.review_month) : 'No review yet'}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {latest ? (
                      <div className="flex items-center gap-1.5 text-xs tabular-nums text-slate-600">
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium">
                          O:{latest.output_quality}
                        </span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium">
                          A:{latest.attendance}
                        </span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium">
                          T:{latest.teamwork}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {avg !== null ? (
                      <ScoreBadge score={avg} size="sm" />
                    ) : (
                      <span className="text-xs text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectForReview(emp.id)}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 ${
                          isSelected
                            ? 'bg-crystal-600 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <ClipboardEdit className="h-3.5 w-3.5 shrink-0" />
                        <span>Log / Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTimeline(emp.id)}
                        title={`View ${emp.name}'s timeline`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500"
                      >
                        <span>Timeline</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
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
        {paginatedEmployees.map((emp) => {
          const latest = latestByEmployee[emp.id];
          const avg = latest ? computeReviewAverage(latest) : null;
          const isSelected = emp.id === selectedEmployeeId;

          return (
            <div
              key={emp.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                isSelected
                  ? 'border-crystal-300 bg-crystal-50/50'
                  : 'border-slate-200/90 bg-white'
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

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <span className="text-xs text-slate-500 tabular-nums">
                  {latest
                    ? `${formatMonthShort(latest.review_month)} · O:${latest.output_quality} A:${latest.attendance} T:${latest.teamwork}`
                    : 'No check-ins yet'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectForReview(emp.id)}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-crystal-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <ClipboardEdit className="h-3 w-3 shrink-0" />
                    <span>Log / Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTimeline(emp.id)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <span>Timeline</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredEmployees.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">
          No team members match “{search}”.
        </p>
      ) : (
        /* Pagination Footer */
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500 tabular-nums">
            Showing <span className="font-semibold text-slate-800">{showingFrom}–{showingTo}</span> of{' '}
            <span className="font-semibold text-slate-800">{totalItems}</span> team{' '}
            {totalItems === 1 ? 'member' : 'members'}
          </p>

          <nav
            aria-label="Team directory pagination"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {pageNumbers.map((pageNum) => {
                const isActive = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`min-w-[30px] rounded-lg px-2 py-1.5 text-xs font-semibold tabular-nums transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-crystal-500 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        </div>
      )}
    </section>
  );
}
