import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="dashboard-shell">
      {/* Sidebar skeleton */}
      <aside className="dashboard-sidebar hidden w-56 lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        <div className="p-3">
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-4 p-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-4 w-16 mt-4" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </aside>

      <div className="flex flex-col flex-1 lg:ml-56">
        {/* Topbar skeleton */}
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border px-4">
          <Skeleton className="h-8 w-8 rounded-lg lg:hidden" />
          <Skeleton className="h-4 w-48" />
        </header>

        {/* Main content skeleton */}
        <main className="flex-1">
          <div className="dashboard-main">
            {/* Page header */}
            <div className="mb-8">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="mt-2 h-5 w-96" />
            </div>

            {/* Card grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-48 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
