import { useState, useCallback } from 'react';
import { DEMO_MANAGER, TEAM_MEMBERS } from '../../data/common/teamMembers';

const SESSION_KEY = 'crystal_people_session_v1';

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { role: null, employeeId: TEAM_MEMBERS[0].id };
    const parsed = JSON.parse(raw);
    return {
      role: parsed.role === 'manager' || parsed.role === 'employee' ? parsed.role : null,
      employeeId: parsed.employeeId || TEAM_MEMBERS[0].id,
    };
  } catch {
    return { role: null, employeeId: TEAM_MEMBERS[0].id };
  }
}

function saveStoredSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage issues
  }
}

/**
 * Lightweight demo role & persona switcher supporting Manager and Employee views.
 */
export function useAuthRole() {
  const [session, setSession] = useState(readStoredSession);

  const updateSession = useCallback((next) => {
    setSession((prev) => {
      const merged = typeof next === 'function' ? next(prev) : next;
      saveStoredSession(merged);
      return merged;
    });
  }, []);

  const signInAsManager = useCallback(() => {
    updateSession((prev) => ({ ...prev, role: 'manager' }));
  }, [updateSession]);

  const signInAsEmployee = useCallback(
    (employeeId) => {
      updateSession({
        role: 'employee',
        employeeId: employeeId || TEAM_MEMBERS[0].id,
      });
    },
    [updateSession]
  );

  const switchRole = useCallback(
    (nextRole) => {
      updateSession((prev) => ({ ...prev, role: nextRole }));
    },
    [updateSession]
  );

  const selectEmployee = useCallback(
    (employeeId) => {
      updateSession((prev) => ({ ...prev, employeeId }));
    },
    [updateSession]
  );

  const signOut = useCallback(() => {
    updateSession((prev) => ({ ...prev, role: null }));
  }, [updateSession]);

  const activeEmployee =
    TEAM_MEMBERS.find((m) => m.id === session.employeeId) || TEAM_MEMBERS[0];

  return {
    role: session.role,
    isAuthenticated: session.role !== null,
    isManager: session.role === 'manager',
    isEmployee: session.role === 'employee',
    managerProfile: DEMO_MANAGER,
    activeEmployeeId: activeEmployee.id,
    activeEmployee,
    signInAsManager,
    signInAsEmployee,
    switchRole,
    selectEmployee,
    signOut,
  };
}
