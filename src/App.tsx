import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import RequireAuth from "./components/RequireAuth";
import PageLoader from "./components/ui/PageLoader";
import HomePage from "./pages/HomePage";

// Route-level code splitting: each page ships as its own chunk
const AboutPage = lazy(() => import("./pages/AboutPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const OverviewPage = lazy(() => import("./pages/dashboard/OverviewPage"));
const InventoryPage = lazy(() => import("./pages/dashboard/InventoryPage"));
const AlertsPage = lazy(() => import("./pages/dashboard/AlertsPage"));
const ExchangePage = lazy(() => import("./pages/dashboard/ExchangePage"));

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>

      <Route
        path="/login"
        element={
          <Suspense fallback={<PageLoader className="min-h-screen" />}>
            <AuthPage />
          </Suspense>
        }
      />

      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="exchange" element={<ExchangePage />} />
      </Route>
    </Routes>
  );
}

export default App;
