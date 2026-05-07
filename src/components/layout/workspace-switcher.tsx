"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import type { WorkspaceStatus } from "@/features/workspaces/types";
import { STATUS_LABELS } from "@/features/workspaces/types";
import { cn } from "@/lib/cn";
import { Building2, Check, ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function StatusDot({ status }: { status: WorkspaceStatus }) {
  const colorMap: Record<WorkspaceStatus, string> = {
    PROVISIONING: "bg-[#ff9f0a]",
    ACTIVE: "bg-[#34c759]",
    SUSPENDED: "bg-[#ff9f0a]",
    ARCHIVED: "bg-[rgba(0,0,0,0.48)]",
  };
  return (
    <span className={cn("inline-block h-2 w-2 shrink-0 rounded-full", colorMap[status])} />
  );
}

export function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { data: workspaces, isLoading } = useWorkspaces();

  const workspaceIdMatch = pathname.match(/\/workspaces\/([^/]+)/);
  const activeWorkspaceId = workspaceIdMatch?.[1];
  const activeWorkspace =
    workspaces?.find((ws) => ws.id === activeWorkspaceId) ?? workspaces?.[0];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open]);

  if (isLoading) {
    return (
      <div className="px-3 pt-3">
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  if (!workspaces || workspaces.length === 0) {
    return (
      <div className="px-3 pt-3">
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[14px] text-[rgba(0,0,0,0.55)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
          onClick={() => router.push("/dashboard/workspaces")}
        >
          <Building2 className="h-4 w-4" />
          <span>No Workspace</span>
          <Plus className="ml-auto h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative px-3 pt-3" ref={dropdownRef}>
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[14px] text-[rgba(0,0,0,0.7)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
        onClick={() => setOpen(!open)}
      >
        <span className="flex items-center gap-2 min-w-0">
          {activeWorkspace ? (
            <>
              <StatusDot status={activeWorkspace.status} />
              <span className="truncate font-medium">{activeWorkspace.name}</span>
            </>
          ) : (
            <span>Select workspace</span>
          )}
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-3 right-3 top-full z-50 mt-1 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] shadow-[0_20px_60px_rgba(0,0,0,0.12)] overflow-hidden">
          <div className="max-h-64 overflow-y-auto py-1">
            {workspaces.map((ws) => {
              const isActive = ws.id === activeWorkspaceId;
              return (
                <button
                  key={ws.id}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-[14px] text-left transition-colors hover:bg-[rgba(0,0,0,0.04)]",
                    isActive && "bg-[rgba(0,0,0,0.04)]",
                  )}
                  onClick={() => {
                    router.push(`/dashboard/workspaces/${ws.id}/settings`);
                    setOpen(false);
                  }}
                >
                  <StatusDot status={ws.status} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#1d1d1f]">{ws.name}</p>
                    <p className="text-[12px] text-[rgba(0,0,0,0.48)]">{STATUS_LABELS[ws.status]}</p>
                  </div>
                  {isActive && <Check className="h-4 w-4 shrink-0 text-[#6366f1]" />}
                </button>
              );
            })}
          </div>
          <div className="border-t border-[rgba(0,0,0,0.06)] px-2 py-1.5">
            <Link
              href="/dashboard/workspaces"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[14px] text-[rgba(0,0,0,0.55)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
            >
              <Building2 className="h-3.5 w-3.5" />
              All Workspaces
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
