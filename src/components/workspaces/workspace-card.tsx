"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { ArrowRight, Users } from "lucide-react";
import Link from "next/link";
import type { Workspace, WorkspaceStatus } from "@/features/workspaces/types";
import { STATUS_LABELS } from "@/features/workspaces/types";

function StatusDot({ status }: { status: WorkspaceStatus }) {
  const colorMap: Record<WorkspaceStatus, string> = {
    PROVISIONING: "bg-chart-3",
    ACTIVE: "bg-chart-2",
    SUSPENDED: "bg-chart-3",
    ARCHIVED: "bg-muted-foreground",
  };

  return (
    <span className="flex items-center gap-1.5">
      <span
        className={cn("inline-block h-2 w-2 rounded-full", colorMap[status])}
      />
      <span className="type-micro text-muted-foreground">
        {STATUS_LABELS[status]}
      </span>
    </span>
  );
}

interface WorkspaceCardProps {
  workspace: Workspace;
}

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  return (
    <Card className="group transition-shadow hover:shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="truncate">{workspace.name}</CardTitle>
            <p className="mt-1 type-caption text-muted-foreground">
              {workspace.slug}
            </p>
          </div>
          <StatusDot status={workspace.status} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1.5 type-caption text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          <span>Members</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
          <Link href={`/dashboard/workspaces/${workspace.id}/settings`}>
            Manage
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function WorkspaceCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="mt-1 h-4 w-20" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-20" />
      </CardContent>
      <CardFooter>
        <Skeleton className="ml-auto h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
