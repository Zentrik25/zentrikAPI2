"use client";

import { useAuth } from "@/providers/auth-provider";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLoading from "@/app/dashboard/loading";
import type { UserRole } from "@/features/auth/types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, isServerUnreachable, retry } =
    useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isServerUnreachable) {
      const redirect = new URL("/login", window.location.origin);
      redirect.searchParams.set("redirect", pathname);
      window.location.replace(redirect.toString());
    }
  }, [isLoading, isAuthenticated, isServerUnreachable, pathname]);

  if (isLoading) {
    return <DashboardLoading />;
  }

  if (isServerUnreachable) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-subtle px-4">
        <div className="surface-card flex max-w-md flex-col items-center gap-4 p-12 text-center">
          <ShieldAlert className="h-10 w-10 text-destructive" />
          <h2 className="type-tile-heading">Unable to connect</h2>
          <p className="type-caption text-muted-foreground">
            Check your internet connection and try again.
          </p>
          <Button variant="outline" onClick={retry} className="mt-2">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRoles && user?.role) {
    if (!requiredRoles.includes(user.role)) {
      return <ForbiddenPage />;
    }
  }

  return <>{children}</>;
}

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-subtle px-4">
      <div className="surface-card flex max-w-md flex-col items-center gap-4 p-12 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" />
        <h2 className="type-tile-heading">Access denied</h2>
        <p className="type-caption text-muted-foreground">
          You don&apos;t have permission to access this page. Contact your
          workspace admin if you believe this is a mistake.
        </p>
        <Button variant="outline" onClick={() => window.history.back()}>
          Go back
        </Button>
      </div>
    </div>
  );
}
