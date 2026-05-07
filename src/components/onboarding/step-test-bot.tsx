"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendTestMessageSchema, type SendTestMessageInput } from "@/features/channels/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface StepTestBotProps {
  workspaceId: string;
  onComplete: () => void;
}

export function StepTestBot({ workspaceId, onComplete }: StepTestBotProps) {
  const [deliveryStatus, setDeliveryStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [messageId, setMessageId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SendTestMessageInput>({
    resolver: zodResolver(sendTestMessageSchema),
    defaultValues: {
      phone_number: "",
      message: "Hi! This is a test message from your new AI assistant. Reply to see how it works!",
    },
  });

  async function onSubmit(data: SendTestMessageInput) {
    setDeliveryStatus("sending");
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const accessToken = localStorage.getItem("zentrik.access_token");

      const res = await fetch(`${baseUrl}/api/v1/channels/whatsapp/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to send test message");
      }

      const envelope = await res.json();
      setDeliveryStatus("sent");
      setMessageId(envelope.data.message_id);
      toast.success("Test message sent");
    } catch (error) {
      setDeliveryStatus("failed");
      toast.error(
        error instanceof Error ? error.message : "Failed to send test message",
      );
    }
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Test your bot</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Send a test WhatsApp message to verify everything is working.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="phone">Your phone number</Label>
          <Input
            id="phone"
            placeholder="+1234567890"
            {...register("phone_number")}
          />
          {errors.phone_number && (
            <p className="type-micro text-destructive">
              {errors.phone_number.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="test-msg">Message</Label>
          <textarea
            id="test-msg"
            rows={3}
            className="form-control resize-y min-h-[80px]"
            {...register("message")}
          />
          {errors.message && (
            <p className="type-micro text-destructive">{errors.message.message}</p>
          )}
        </div>

        <Button
          type="submit"
          size="pill"
          className="w-full"
          disabled={deliveryStatus === "sending"}
        >
          {deliveryStatus === "sending" && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {deliveryStatus === "sending" ? "Sending..." : "Send Test Message"}
        </Button>
      </form>

      {/* Status */}
      {deliveryStatus === "sent" && (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-chart-2/40 bg-chart-2/10 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-chart-2" />
          <div>
            <p className="type-caption font-medium">Message sent</p>
            <p className="type-micro text-muted-foreground">
              Check your WhatsApp. Message ID: {messageId?.slice(0, 8)}...
            </p>
          </div>
        </div>
      )}

      {deliveryStatus === "failed" && (
        <div className="mt-4 flex items-center gap-3 rounded-lg border-l-4 border-destructive bg-destructive/5 px-4 py-3">
          <XCircle className="h-5 w-5 text-destructive" />
          <p className="type-caption">Failed to send. Check your number and try again.</p>
        </div>
      )}

      {deliveryStatus === "sent" && (
        <Button
          onClick={onComplete}
          size="pill"
          className="mt-4 w-full"
        >
          Continue to Go Live
        </Button>
      )}
    </div>
  );
}
