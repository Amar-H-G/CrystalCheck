import { useAuthRole } from '../hooks/useAuthRole';
import { useEmployees } from '../hooks/useEmployees';
import { useReviews } from '../hooks/useReviews';
import { useAiInsights } from '../hooks/useAiInsights';
import { LoginPage } from '../pages/LoginPage';
import { AppShell } from './AppShell';

/**
 * Root application component connecting demo auth/role state,
 * 20-person team data, Supabase/local review persistence, and Groq AI insights.
 */
export function App() {
  const auth = useAuthRole();
  const employeesHook = useEmployees();
  const reviewsHook = useReviews();
  const aiInsights = useAiInsights({
    employees: employeesHook.employees,
    reviews: reviewsHook.reviews,
    activeEmployee: auth.activeEmployee,
  });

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
      aiInsights={aiInsights}
    />
  );
}

export default App;
