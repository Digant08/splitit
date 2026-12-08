import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AddExpenseSheet } from './components/modals/AddExpenseSheet';
import { ToastRegion } from './components/ui/ToastRegion';
import { PrototypeProvider } from './context/PrototypeContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardPage } from './pages/app/DashboardPage';
import { WelcomePage } from './pages/auth/WelcomePage';

const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const ActivityPage = lazy(() =>
  import('./pages/app/ActivityPage').then((m) => ({ default: m.ActivityPage }))
);
const ExpenseDetailPage = lazy(() =>
  import('./pages/app/ExpenseDetailPage').then((m) => ({
    default: m.ExpenseDetailPage,
  }))
);
const FriendsPage = lazy(() =>
  import('./pages/app/FriendsPage').then((m) => ({ default: m.FriendsPage }))
);
const GroupDetailPage = lazy(() =>
  import('./pages/app/GroupDetailPage').then((m) => ({ default: m.GroupDetailPage }))
);
const GroupsPage = lazy(() =>
  import('./pages/app/GroupsPage').then((m) => ({ default: m.GroupsPage }))
);
const SettleUpPage = lazy(() =>
  import('./pages/app/SettleUpPage').then((m) => ({ default: m.SettleUpPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupOtpPage = lazy(() =>
  import('./pages/auth/SignupOtpPage').then((m) => ({ default: m.SignupOtpPage }))
);

function RouteFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="theme-canvas min-h-dvh w-full"
    />
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/signup" element={<SignupOtpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/:groupId" element={<GroupDetailPage />} />
        <Route path="/groups/:groupId/settle" element={<SettleUpPage />} />
        <Route path="/expenses/:expenseId" element={<ExpenseDetailPage />} />
        <Route path="/settle" element={<SettleUpPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="/compare" element={<ComparePage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      <AddExpenseSheet />
      <ToastRegion />
    </Suspense>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <PrototypeProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </PrototypeProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
