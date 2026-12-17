import { useAuthRole } from '../hooks/common/useAuthRole';
import { useEmployees } from '../hooks/common/useEmployees';
import { useReviews } from '../hooks/common/useReviews';
import { LoginPage } from '../pages/login/LoginPage';
import { AppShell } from './AppShell';

/**
 * Root application component connecting demo auth/role state,
 * 20-person team data, and Supabase/local review persistence.
 */
export function App() {
  const auth = useAuthRole();
  const employeesHook = useEmployees();
  const reviewsHook = useReviews();

  if (!auth.isAuthenticated) {
    return (
      <LoginPage
        managerProfile={auth.managerProfile}
        employees={employeesHook.employees}
        defaultEmployeeId={auth.activeEmployeeId}
        onSignInManager={auth.signInAsManager}
        onSignInEmployee={auth.signInAsEmployee}
      />
    );
  }

  return (
    <AppShell
      auth={auth}
      employeesHook={employeesHook}
      reviewsHook={reviewsHook}
    />
  );
}

export default App;
