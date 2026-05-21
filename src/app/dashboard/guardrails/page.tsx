"use client";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  GuardrailLogTable,
  GuardrailLogTableSkeleton,
} from "@/components/guardrails/guardrail-log-table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useAgents } from "@/features/agents/hooks/use-agents";
import { useGuardrailLogs, useTestGuardrail } from "@/features/agents/hooks/use-guardrails";
import type { GuardrailTestResult } from "@/features/agents/types";
import { cn } from "@/lib/cn";
import { ChevronLeft, ChevronRight, FlaskConical, Shield, X } from "lucide-react";
import { useState } from "react";

const ACTION_FILTERS = [
  { value: undefined, label: "All" },
  { value: "send_reply", label: "Replied" },
  { value: "fallback", label: "Fallback" },
  { value: "handoff", label: "Handoff" },
  { value: "ignore", label: "Ignored" },
] as const;

const TEST_ACTION_CONFIG: Record<string, { label: string; className: string }> = {
  send_reply: { label: "Reply sent", className: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  fallback: { label: "Fallback triggered", className: "text-amber-700 bg-amber-50 border-amber-200" },
  handoff: { label: "Handoff triggered", className: "text-blue-700 bg-blue-50 border-blue-200" },
  ignore: { label: "Ignored", className: "text-gray-600 bg-gray-100 border-gray-200" },
};

export default function GuardrailsPage() {
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [showTest, setShowTest] = useState(false);
  const [testAgentId, setTestAgentId] = useState<string>("");
  const [customerMessage, setCustomerMessage] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [testResult, setTestResult] = useState<GuardrailTestResult | null>(null);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const { data: agents, isLoading: agentsLoading } = useAgents(workspace?.id);

  const agentNames: Record<string, string> = {};
  agents?.forEach((a) => {
    agentNames[a.id] = a.name;
  });

  const activeAgentId = selectedAgentId || undefined;

  const {
    data: logsData,
    isLoading: logsLoading,
    isError,
    refetch,
  } = useGuardrailLogs(workspace?.id, activeAgentId, page, actionFilter);

  const testMutation = useTestGuardrail(workspace?.id, testAgentId || undefined);

  const isLoading = wsLoading || agentsLoading;
  const logs = logsData?.items ?? [];
  const total = logsData?.total ?? 0;
  const pageSize = logsData?.page_size ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function handleActionFilter(value: string | undefined) {
    setActionFilter(value);
    setPage(1);
  }

  function handleAgentChange(id: string) {
    setSelectedAgentId(id);
    setPage(1);
  }

  async function handleRunTest() {
    if (!testAgentId || !customerMessage.trim() || !aiReply.trim()) return;
    const data = await testMutation.mutateAsync({
      customer_message: customerMessage,
      ai_reply: aiReply,
    });
    setTestResult(data.result);
  }

  function resetTest() {
    setTestResult(null);
    setCustomerMessage("");
    setAiReply("");
  }

  return (
    <div>
      <PageHeader
        title="Guardrails"
        description="Inspect AI safety logs and dry-run guardrail rules against test messages."
        actions={
          workspace && (
            <Button
              size="pill"
              variant={showTest ? "outline" : "default"}
              onClick={() => {
                setShowTest((v) => !v);
                resetTest();
              }}
            >
              {showTest ? (
                <>
                  <X className="h-4 w-4" />
                  Close test
                </>
              ) : (
                <>
                  <FlaskConical className="h-4 w-4" />
                  Test rules
                </>
              )}
            </Button>
          )
        }
      />

      {/* Test panel */}
      {showTest && workspace && (
        <div className="dashboard-panel p-6 mb-6 max-w-2xl space-y-5">
          <h3 className="type-tile-heading">Test guardrail rules</h3>

          <div className="space-y-2">
            <Label>Agent</Label>
            <select
              className="form-control"
              value={testAgentId}
              onChange={(e) => {
                setTestAgentId(e.target.value);
                setTestResult(null);
              }}
            >
              <option value="">Select an agent…</option>
              {agents?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Customer message</Label>
            <textarea
              rows={3}
              className="form-control resize-y"
              placeholder="What the customer said…"
              value={customerMessage}
              onChange={(e) => setCustomerMessage(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>AI reply to test</Label>
            <textarea
              rows={3}
              className="form-control resize-y"
              placeholder="The AI's proposed reply…"
              value={aiReply}
              onChange={(e) => setAiReply(e.target.value)}
            />
          </div>

          <Button
            size="pill"
            onClick={handleRunTest}
            disabled={
              !testAgentId ||
              !customerMessage.trim() ||
              !aiReply.trim() ||
              testMutation.isPending
            }
          >
            {testMutation.isPending ? "Running…" : "Run test"}
          </Button>

          {testResult && (
            <div className="rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md border px-2.5 py-1 text-[12px] font-semibold",
                    TEST_ACTION_CONFIG[testResult.action]?.className ??
                      "text-gray-600 bg-gray-100 border-gray-200",
                  )}
                >
                  {TEST_ACTION_CONFIG[testResult.action]?.label ?? testResult.action}
                </span>
                {testResult.checks_passed ? (
                  <span className="text-[12px] text-emerald-600">All checks passed</span>
                ) : (
                  <span className="text-[12px] text-red-600">One or more checks failed</span>
                )}
              </div>

              {testResult.flags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {testResult.flags.map((f) => (
                    <span
                      key={f}
                      className="rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}

              {testResult.reason && (
                <p className="text-[13px] text-muted-foreground">{testResult.reason}</p>
              )}
            </div>
          )}
        </div>
      )}

      {isLoading && <GuardrailLogTableSkeleton />}

      {!isLoading && !workspace && (
        <EmptyState
          icon={Shield}
          title="No workspace selected"
          description="Create a workspace first to view guardrail activity."
        />
      )}

      {!isLoading && workspace && (
        <>
          {/* Filters */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <select
              className="form-control w-auto min-w-[160px] text-[13px]"
              value={selectedAgentId}
              onChange={(e) => handleAgentChange(e.target.value)}
            >
              <option value="">All agents</option>
              {agents?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg border border-border p-1">
              {ACTION_FILTERS.map((f) => (
                <button
                  key={String(f.value)}
                  type="button"
                  onClick={() => handleActionFilter(f.value)}
                  className={cn(
                    "rounded-md px-3 py-1 text-[12px] font-medium transition-colors",
                    actionFilter === f.value
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {total > 0 && (
              <span className="ml-auto text-[12px] text-muted-foreground">
                {total} event{total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Table */}
          {logsLoading && <GuardrailLogTableSkeleton />}

          {!logsLoading && isError && (
            <ErrorState
              title="Failed to load logs"
              description="Could not retrieve guardrail logs. Please try again."
              onRetry={() => refetch()}
            />
          )}

          {!logsLoading && !isError && (
            <GuardrailLogTable logs={logs} agentNames={agentNames} />
          )}

          {/* Pagination */}
          {!logsLoading && totalPages > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-[13px] text-muted-foreground">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
