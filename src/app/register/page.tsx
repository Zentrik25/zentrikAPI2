import { Suspense } from "react";
import { RegisterForm } from "@/features/auth/components/register-form";
import { AuthCard } from "@/features/auth/components/auth-card";
import { Skeleton } from "@/components/ui/skeleton";

function RegisterFormFallback() {
  return (
    <AuthCard
      title="Create account"
      subtitle="Get started with a free account"
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-pill" />
      </div>
    </AuthCard>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFormFallback />}>
      <RegisterForm />
    </Suspense>
  );
}
