"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardTopbar } from "@/components/layout/dashboard-topbar";
import { Sidebar } from "@/components/layout/sidebar";
import { useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#ffffff]">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex flex-col flex-1 lg:ml-56">
          <DashboardTopbar onMenuClick={() => setMobileOpen(true)} />

          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-6 py-6">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
