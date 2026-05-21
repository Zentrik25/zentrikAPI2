"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useConnectWhatsAppManual,
  type ManualConnectInput,
} from "@/features/channels/whatsapp/hooks/use-whatsapp-config";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface StepConnectWhatsAppProps {
  workspaceId: string;
  onComplete: () => void;
}

const schema = z.object({
  waba_id: z.string().min(1, "Required"),
  phone_number_id: z.string().min(1, "Required"),
  access_token: z.string().min(10, "Required"),
  display_phone_number: z.string().optional(),
  business_id: z.string().optional(),
});

export function StepConnectWhatsApp({ onComplete }: StepConnectWhatsAppProps) {
  const [connected, setConnected] = useState(false);
  const connectMutation = useConnectWhatsAppManual();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ManualConnectInput>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: ManualConnectInput) {
    await connectMutation.mutateAsync(data);
    setConnected(true);
    onComplete();
  }

  if (connected) {
    return (
      <div className="dashboard-panel p-6 max-w-lg">
        <div className="flex items-center gap-3 rounded-lg border border-[#34c759]/40 bg-[#34c759]/10 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-[#34c759] shrink-0" />
          <div>
            <p className="type-caption font-medium">WhatsApp connected</p>
            <p className="type-micro text-muted-foreground">Your business number has been linked.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Connect WhatsApp</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Enter your Meta credentials. No Meta app approval needed — a system user token works immediately.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="waba_id" className="type-micro">WABA ID</Label>
          <Input
            id="waba_id"
            placeholder="123456789012345"
            {...register("waba_id")}
          />
          {errors.waba_id && (
            <p className="text-[12px] text-[#ef4444]">{errors.waba_id.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone_number_id" className="type-micro">Phone Number ID</Label>
          <Input
            id="phone_number_id"
            placeholder="987654321098765"
            {...register("phone_number_id")}
          />
          {errors.phone_number_id && (
            <p className="text-[12px] text-[#ef4444]">{errors.phone_number_id.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="access_token" className="type-micro">System User Access Token</Label>
          <Input
            id="access_token"
            type="password"
            placeholder="EAAxxxxxxxx..."
            {...register("access_token")}
          />
          {errors.access_token && (
            <p className="text-[12px] text-[#ef4444]">{errors.access_token.message}</p>
          )}
          <p className="text-[11px] text-muted-foreground">
            Meta Business Manager → System Users → Generate token
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="display_phone_number" className="type-micro">
            Display phone <span className="text-muted-foreground">(optional — auto-fetched)</span>
          </Label>
          <Input
            id="display_phone_number"
            placeholder="+1 415 555 2671"
            {...register("display_phone_number")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="business_id" className="type-micro">
            Business ID <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="business_id"
            placeholder="112233445566778"
            {...register("business_id")}
          />
        </div>

        <Button
          type="submit"
          size="pill"
          className="w-full mt-2"
          disabled={isSubmitting || connectMutation.isPending}
        >
          {connectMutation.isPending ? "Verifying with Meta…" : "Connect WhatsApp"}
        </Button>
      </form>
    </div>
  );
}
