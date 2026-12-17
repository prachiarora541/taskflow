import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { hasActiveSession, touchSession } from "./utils/session";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useTheme } from "./hooks/useTheme";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";

function lazyPage(importPage, exportName) {
  return lazy(() =>
    importPage().then((module) => ({ default: module[exportName] })),
  );
}

const Analytics = lazyPage(() => import("./pages/Analytics"), "Analytics");
const LoginPage = lazyPage(() => import("./pages/LoginPage"), "LoginPage");
const SignupPage = lazyPage(() => import("./pages/SignupPage"), "SignupPage");
const Dashboard = lazyPage(() => import("./pages/Dashboard"), "Dashboard");
const DailyPlanner = lazyPage(
  () => import("./pages/DailyPlanner"),
  "DailyPlanner",
);
const EisenhowerMatrix = lazyPage(
  () => import("./pages/EisenhowerMatrix"),
  "EisenhowerMatrix",
);
const Landing = lazyPage(() => import("./pages/Landing"), "Landing");
const NotFound = lazyPage(() => import("./pages/NotFound"), "NotFound");
const Profile = lazyPage(() => import("./pages/Profile"), "Profile");
const SettingsPage = lazyPage(() => import("./pages/SettingsPage"), "SettingsPage");
const TaskDetailsPage = lazyPage(
  () => import("./pages/TaskDetailsPage"),
  "TaskDetailsPage",
);
const Calendar = lazyPage(() => import("./pages/Calendar"), "Calendar");
const Focus = lazyPage(() => import("./pages/Focus"), "Focus");

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <Suspense
          fallback={
            <div className="route-loading" role="status" aria-live="polite">
              Loading TaskFlow…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/planner" element={<DailyPlanner />} />
                <Route path="/matrix" element={<EisenhowerMatrix />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/focus" element={<Focus />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/tasks/:id" element={<TaskDetailsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ThemeProvider>
    </BrowserRouter>
  );
}

function ProtectedRoute() {
  return hasActiveSession() ? <Outlet /> : <Navigate to="/login" replace />;
}

function AppLayout() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  useEffect(() => {
    const activityEvents = ["click", "keydown", "mousemove", "touchstart"];
    const refreshSession = () => touchSession();
    const checkSession = () => {
      if (!hasActiveSession())
        navigate("/login?expired=true", { replace: true });
    };
    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, refreshSession),
    );
    const interval = window.setInterval(checkSession, 30_000);
    return () => {
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, refreshSession),
      );
      window.clearInterval(interval);
    };
  }, [navigate]);
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="workspace-main">
        <Navbar theme={theme} setTheme={setTheme} />
        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default App;
