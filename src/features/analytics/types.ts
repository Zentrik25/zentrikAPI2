export interface DailyMessageVolume {
  date: string;
  inbound: number;
  outbound: number;
}

export interface ConversationStats {
  open: number;
  bot_active: number;
  needs_human: number;
  closed: number;
  total: number;
}

export interface AgentStats {
  agent_id: string;
  name: string;
  conversations: number;
  avg_response_ms: number | null;
}

export interface SummaryTotals {
  total_messages: number;
  total_conversations: number;
  active_contacts: number;
  avg_response_ms: number | null;
  resolution_rate: number | null;
}

export interface AnalyticsDashboard {
  summary: SummaryTotals;
  conversation_stats: ConversationStats;
  message_volume: DailyMessageVolume[];
  top_agents: AgentStats[];
  period_days: number;
}
