import { useMemo, useCallback } from 'react';
import { TEAM_MEMBERS, DEPARTMENTS } from '../../data/common/teamMembers';

/**
 * Provides Crystal Group's 20-person roster and lookup helpers.
 */
export function useEmployees() {
  const employeeMap = useMemo(
    () => Object.fromEntries(TEAM_MEMBERS.map((member) => [member.id, member])),
    []
  );

  const getEmployeeById = useCallback(
    (id) => employeeMap[id] || null,
    [employeeMap]
  );

  return {
    employees: TEAM_MEMBERS,
    departments: DEPARTMENTS,
    totalCount: TEAM_MEMBERS.length,
    getEmployeeById,
  };
}
