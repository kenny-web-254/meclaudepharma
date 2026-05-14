import { AnimatePresence } from "framer-motion";
import { AlertTriangle, Home } from "lucide-react";
import * as React from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { Button, Card, CardContent, Skeleton } from "@/components/ui";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { registerPharmaOSServiceWorker } from "@/services/pwa";

const LoginPage = React.lazy(() => import("@/pages/auth").then((module) => ({ default: module.LoginPage })));
const RegisterPage = React.lazy(() => import("@/pages/auth").then((module) => ({ default: module.RegisterPage })));
const ForgotPasswordPage = React.lazy(() => import("@/pages/auth").then((module) => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = React.lazy(() => import("@/pages/auth").then((module) => ({ default: module.ResetPasswordPage })));
const DashboardPage = React.lazy(() => import("@/pages/dashboard").then((module) => ({ default: module.DashboardPage })));
const InventoryPage = React.lazy(() => import("@/pages/inventory").then((module) => ({ default: module.InventoryPage })));
const POSPage = React.lazy(() => import("@/pages/pos").then((module) => ({ default: module.POSPage })));
const CustomersPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.CustomersPage })));
const NotificationsPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.NotificationsPage })));
const SuppliersPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.SuppliersPage })));
const PurchasesPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.PurchasesPage })));
const ReportsPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.ReportsPage })));
const SettingsPage = React.lazy(() => import("@/pages/operations").then((module) => ({ default: module.SettingsPage })));

export function App() {
  React.useEffect(() => {
    const update = registerPharmaOSServiceWorker(
      () => toast.info("A new PharmaOS version is ready. Refresh when convenient."),
      () => toast.success("PharmaOS is ready for offline use")
    );
    return () => {
      void update();
    };
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </ErrorBoundary>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <React.Suspense fallback={<RouteFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="pos" element={<POSPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route element={<ProtectedRoute roles={["Admin", "Store Manager"]} />}>
                <Route path="suppliers" element={<SuppliersPage />} />
                <Route path="purchases" element={<PurchasesPage />} />
                <Route path="reports" element={<ReportsPage />} />
              </Route>
              <Route element={<ProtectedRoute roles={["Admin"]} />}>
                <Route path="settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </React.Suspense>
    </AnimatePresence>
  );
}

function RouteFallback() {
  return (
    <div className="grid min-h-screen gap-4 bg-mesh-light p-6 dark:bg-mesh-dark md:grid-cols-[18rem_1fr]">
      <Card className="hidden md:block">
        <CardContent className="space-y-4 p-5">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-4/5" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-5 p-6">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-72" />
        </CardContent>
      </Card>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-md">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <AlertTriangle className="text-warning" />
          <div>
            <h1 className="text-2xl font-semibold">Route not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">The requested PharmaOS module is not available.</p>
          </div>
          <Button asChild variant="premium">
            <Link to="/">
              <Home />
              Back to dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-mesh-light p-6">
          <Card className="max-w-lg">
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <AlertTriangle className="text-destructive" />
              <div>
                <h1 className="text-2xl font-semibold">PharmaOS recovered from an error</h1>
                <p className="mt-2 text-sm text-muted-foreground">Refresh the app shell to return to the command center.</p>
              </div>
              <Button variant="premium" onClick={() => window.location.reload()}>
                Reload app
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
