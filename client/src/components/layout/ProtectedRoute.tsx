import * as React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { usePharmaStore } from "@/store/pharmaStore";
import type { Role } from "@/types";

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const user = usePharmaStore((state) => state.user);
  const location = useLocation();
  const [hydrated, setHydrated] = React.useState(usePharmaStore.persist.hasHydrated());

  React.useEffect(() => {
    const unsubscribe = usePharmaStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(usePharmaStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-light px-6 dark:bg-mesh-dark">
        <div className="h-2 w-48 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
