import { AlertCircle, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { WhatsAppConfig } from "@/features/channels/whatsapp/hooks/use-whatsapp-config";

interface StatusBannerProps {
  waConfig: WhatsAppConfig | null | undefined;
  needsHumanCount: number;
}

export function StatusBanner({ waConfig, needsHumanCount }: StatusBannerProps) {
  if (waConfig === undefined) return null;

  if (waConfig === null) {
    return (
      <div className="rounded-xl px-4 py-3 flex items-center gap-3 text-[13px] bg-amber-50 border border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
        <span>WhatsApp not connected — messages won&apos;t be received.</span>
        <Link href="/dashboard/whatsapp" className="font-medium underline underline-offset-2 ml-auto">
          Connect now →
        </Link>
      </div>
    );
  }

  if (waConfig.status === "disabled") {
    return (
      <div className="rounded-xl px-4 py-3 flex items-center gap-3 text-[13px] bg-amber-50 border border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
        <span>WhatsApp is disabled. Reconnect to resume messaging.</span>
        <Link href="/dashboard/whatsapp" className="font-medium underline underline-offset-2 ml-auto">
          Reconnect →
        </Link>
      </div>
    );
  }

  if (waConfig.webhook_status === "unknown") {
    return (
      <div className="rounded-xl px-4 py-3 flex items-center gap-3 text-[13px] bg-amber-50 border border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
        <span>Webhook status unknown — messages may be delayed.</span>
      </div>
    );
  }

  if (needsHumanCount > 0) {
    return (
      <div className="rounded-xl px-4 py-3 flex items-center gap-3 text-[13px] bg-[#6366f1]/[0.06] border border-[#6366f1]/20">
        <MessageCircle className="h-4 w-4 text-[#6366f1] shrink-0" />
        <span>
          {needsHumanCount} conversation{needsHumanCount !== 1 ? "s" : ""} need
          {needsHumanCount === 1 ? "s" : ""} human attention.
        </span>
        <Link href="/dashboard/inbox" className="font-medium underline underline-offset-2 ml-auto">
          View inbox →
        </Link>
      </div>
    );
  }

  return null;
}
