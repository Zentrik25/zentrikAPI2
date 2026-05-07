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
import { KNOWLEDGE_TYPE_LABELS, type KnowledgeEntry } from "@/features/knowledge/types";
import { useDeleteKnowledge } from "@/features/knowledge/hooks/use-knowledge";
import { ArrowRight, BookOpen, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const TYPE_COLORS: Record<string, string> = {
  faq: "bg-[#6366f1]/[0.08] text-[#6366f1]",
  policy: "bg-[#f59e0b]/[0.12] text-[#d97706]",
  service: "bg-[#10b981]/[0.10] text-[#059669]",
  pricing: "bg-[#3b82f6]/[0.10] text-[#2563eb]",
  hours: "bg-[#8b5cf6]/[0.10] text-[#7c3aed]",
  contact: "bg-[#ec4899]/[0.10] text-[#db2777]",
  general: "bg-[rgba(0,0,0,0.05)] text-[rgba(0,0,0,0.55)]",
};

interface KnowledgeCardProps {
  entry: KnowledgeEntry;
  workspaceId: string;
}

export function KnowledgeCard({ entry, workspaceId }: KnowledgeCardProps) {
  const deleteMutation = useDeleteKnowledge(workspaceId);
  const [confirming, setConfirming] = useState(false);

  function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    deleteMutation.mutate(entry.id);
  }

  return (
    <Card className="group flex flex-col transition-shadow hover:shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[rgba(0,0,0,0.04)]">
              <BookOpen className="h-4 w-4 text-[rgba(0,0,0,0.48)]" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate">{entry.title}</CardTitle>
              <span
                className={`mt-1 inline-block rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  TYPE_COLORS[entry.knowledge_type] ?? TYPE_COLORS.general
                }`}
              >
                {KNOWLEDGE_TYPE_LABELS[entry.knowledge_type]}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="line-clamp-3 text-[13px] text-muted-foreground">
          {entry.content}
        </p>
      </CardContent>

      <CardFooter className="gap-2">
        {confirming ? (
          <>
            <Button
              variant="destructive"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              {deleteMutation.isPending ? "Deleting..." : "Confirm delete"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" className="ml-auto" asChild>
              <Link
                href={`/dashboard/knowledge/${entry.id}?workspace_id=${workspaceId}`}
              >
                Edit
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

export function KnowledgeCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-1.5 h-4 w-16 rounded-md" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-3/4" />
        <Skeleton className="mt-2 h-4 w-1/2" />
      </CardContent>
      <CardFooter>
        <Skeleton className="ml-auto h-8 w-16" />
      </CardFooter>
    </Card>
  );
}
