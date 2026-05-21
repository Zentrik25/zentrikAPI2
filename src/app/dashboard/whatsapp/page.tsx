"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useWhatsAppConfig,
  useConnectWhatsAppManual,
  useDisconnectWhatsApp,
  useWhatsAppBusinessProfile,
  useUpdateWhatsAppProfile,
  useUploadWhatsAppProfilePicture,
  type ManualConnectInput,
} from "@/features/channels/whatsapp/hooks/use-whatsapp-config";
import { cn } from "@/lib/cn";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Pencil,
  X,
} from "lucide-react";

// ── Business Profile Card ────────────────────────────────────────────────────

const profileSchema = z.object({
  about: z.string().max(139, "Max 139 characters").optional().or(z.literal("")),
  address: z.string().max(256).optional().or(z.literal("")),
  description: z.string().max(512).optional().or(z.literal("")),
  email: z.string().email("Valid email").or(z.literal("")).optional(),
  website: z.string().url("Valid URL").or(z.literal("")).optional(),
});
type ProfileFormData = z.infer<typeof profileSchema>;

function BusinessProfileCard({ displayPhone }: { displayPhone: string | null }) {
  const { data: profile, isLoading } = useWhatsAppBusinessProfile();
  const updateProfile = useUpdateWhatsAppProfile();
  const uploadPicture = useUploadWhatsAppProfilePicture();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { about: "", address: "", description: "", email: "", website: "" },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        about: profile.about ?? "",
        address: profile.address ?? "",
        description: profile.description ?? "",
        email: profile.email ?? "",
        website: profile.websites?.[0] ?? "",
      });
    }
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  function onSubmit(data: ProfileFormData) {
    updateProfile.mutate(
      {
        about: data.about || null,
        address: data.address || null,
        description: data.description || null,
        email: data.email || null,
        websites: data.website ? [data.website] : [],
      },
      { onSuccess: () => setEditing(false) },
    );
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadPicture.mutate(file);
  }

  return (
    <div className="dashboard-panel p-6 lg:col-span-3 space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-[17px] font-semibold text-foreground">Business Profile</p>
        {!editing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center gap-5">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="relative">
              {profile?.profile_picture_url ? (
                <img
                  src={profile.profile_picture_url}
                  alt="WhatsApp profile"
                  className="h-24 w-24 rounded-full object-cover border-2 border-border"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-[36px] font-bold text-primary">
                  {(displayPhone ?? "W").charAt(0)}
                </div>
              )}
              <button
                type="button"
                disabled={uploadPicture.isPending}
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md hover:brightness-95 transition-all disabled:opacity-50"
                aria-label="Change profile picture"
              >
                {uploadPicture.isPending ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={onFileChange}
            />
            <p className="text-[13px] font-semibold text-foreground">
              {displayPhone ?? "Not assigned"}
            </p>
          </div>

          {/* Info / Edit form */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                <div className="space-y-1">
                  <label className="form-label block">About</label>
                  <input
                    placeholder="Hey there! I am using WhatsApp."
                    className="form-control"
                    {...form.register("about")}
                  />
                  {form.formState.errors.about && (
                    <p className="text-micro text-destructive">{form.formState.errors.about.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="form-label block">Address</label>
                    <input placeholder="123 Main St, City" className="form-control" {...form.register("address")} />
                  </div>
                  <div className="space-y-1">
                    <label className="form-label block">Email</label>
                    <input type="email" placeholder="contact@business.com" className="form-control" {...form.register("email")} />
                    {form.formState.errors.email && (
                      <p className="text-micro text-destructive">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="form-label block">Description</label>
                    <textarea
                      rows={2}
                      placeholder="What your business does..."
                      className="form-control resize-none"
                      {...form.register("description")}
                    />
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="form-label block">Website</label>
                    <input placeholder="https://yourwebsite.com" className="form-control" {...form.register("website")} />
                    {form.formState.errors.website && (
                      <p className="text-micro text-destructive">{form.formState.errors.website.message}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="submit"
                    size="pill"
                    disabled={updateProfile.isPending}
                  >
                    {updateProfile.isPending && (
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    )}
                    Save
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="pill"
                    onClick={() => setEditing(false)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <InfoRow label="About" value={profile?.about} placeholder="No about text set" />
                <InfoRow label="Description" value={profile?.description} />
                <InfoRow label="Address" value={profile?.address} />
                <InfoRow label="Email" value={profile?.email} />
                {profile?.websites?.[0] && (
                  <InfoRow label="Website" value={profile.websites[0]} />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, placeholder }: { label: string; value?: string | null; placeholder?: string }) {
  if (!value && !placeholder) return null;
  return (
    <div>
      <p className="section-label">{label}</p>
      <p className={cn("mt-0.5 text-caption", value ? "text-foreground" : "text-muted-foreground italic")}>
        {value ?? placeholder}
      </p>
    </div>
  );
}

// ── Manual connect form ───────────────────────────────────────────────────────

const manualConnectSchema = z.object({
  waba_id: z.string().min(1, "Required"),
  phone_number_id: z.string().min(1, "Required"),
  access_token: z.string().min(10, "Required"),
  display_phone_number: z.string().optional(),
  business_id: z.string().optional(),
});

function ManualConnectForm({
  onSuccess,
  onCancel,
  showCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
  showCancel: boolean;
}) {
  const connectMutation = useConnectWhatsAppManual();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ManualConnectInput>({
    resolver: zodResolver(manualConnectSchema),
  });

  async function onSubmit(data: ManualConnectInput) {
    await connectMutation.mutateAsync(data);
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="dashboard-panel p-6 space-y-5">
      <div>
        <p className="text-[17px] font-semibold text-foreground">Configure WhatsApp</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Enter your Meta system user credentials. Find these in{" "}
          <span className="font-medium text-foreground">Meta for Developers → WhatsApp → API Setup</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="waba_id" className="type-micro">WABA ID</Label>
          <Input id="waba_id" placeholder="123456789012345" {...register("waba_id")} />
          {errors.waba_id && (
            <p className="text-micro text-destructive">{errors.waba_id.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone_number_id" className="type-micro">Phone Number ID</Label>
          <Input id="phone_number_id" placeholder="987654321098765" {...register("phone_number_id")} />
          {errors.phone_number_id && (
            <p className="text-micro text-destructive">{errors.phone_number_id.message}</p>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="access_token" className="type-micro">System User Access Token</Label>
          <Input
            id="access_token"
            type="password"
            placeholder="EAAxxxxxxxx..."
            {...register("access_token")}
          />
          {errors.access_token && (
            <p className="text-micro text-destructive">{errors.access_token.message}</p>
          )}
          <p className="text-micro text-muted-foreground">
            Generate from Meta Business Manager → System Users → Generate token (needs{" "}
            <code className="rounded bg-accent px-1">whatsapp_business_messaging</code> +{" "}
            <code className="rounded bg-accent px-1">whatsapp_business_management</code>)
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="display_phone_number" className="type-micro">
            Display phone number <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input id="display_phone_number" placeholder="+1 415 555 2671" {...register("display_phone_number")} />
          <p className="text-micro text-muted-foreground">Auto-fetched from Meta if left blank</p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="business_id" className="type-micro">
            Business ID <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input id="business_id" placeholder="112233445566778" {...register("business_id")} />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" size="pill" disabled={isSubmitting || connectMutation.isPending}>
          {connectMutation.isPending ? "Verifying with Meta…" : "Save & Connect"}
        </Button>
        {showCancel && (
          <Button type="button" variant="ghost" size="pill" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default function WhatsAppPage() {
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const { data: config, isLoading, isError, refetch } = useWhatsAppConfig();
  const disconnectMutation = useDisconnectWhatsApp();

  useEffect(() => {
    function onFocus() {
      void refetch();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refetch]);

  async function handleCopyWabaId() {
    if (!config?.waba_id) return;
    await navigator.clipboard.writeText(config.waba_id);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function handleDisconnect() {
    disconnectMutation.mutate(undefined, {
      onSuccess: () => setConfirming(false),
    });
  }

  return (
    <div>
      <PageHeader
        title="WhatsApp"
        description="Manage your WhatsApp Business connection"
        actions={
          config && !showForm ? (
            <Button size="pill" variant="outline" onClick={() => setShowForm(true)}>
              <Pencil className="h-4 w-4" />
              Update credentials
            </Button>
          ) : undefined
        }
      />

      {isLoading && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="dashboard-panel p-6 lg:col-span-2 space-y-4">
            <Skeleton className="h-7 w-48" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          </div>
          <div className="dashboard-panel p-6 space-y-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load WhatsApp config"
          description="Could not retrieve your WhatsApp configuration. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && !config && !showForm && (
        <EmptyState
          icon={MessageCircle}
          title="No WhatsApp connected"
          description="Enter your Meta system user credentials to start receiving and sending messages."
          action={
            <Button size="pill" onClick={() => setShowForm(true)}>
              Configure WhatsApp
            </Button>
          }
        />
      )}

      {!isLoading && !isError && !config && showForm && (
        <ManualConnectForm
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
          showCancel={false}
        />
      )}

      {!isLoading && !isError && config && (
        <div className="grid gap-6 lg:grid-cols-3">
          {showForm && (
            <div className="lg:col-span-3">
              <ManualConnectForm
                onSuccess={() => setShowForm(false)}
                onCancel={() => setShowForm(false)}
                showCancel
              />
            </div>
          )}

          {/* Main config panel */}
          <div className="dashboard-panel p-6 lg:col-span-2 space-y-6">
            {/* Phone + status row */}
            <div className="flex items-start justify-between gap-4">
              <p className="text-[22px] font-semibold text-foreground leading-tight">
                {config.display_phone_number ?? (
                  <span className="text-muted-foreground text-[18px] font-normal">Not assigned</span>
                )}
              </p>
              <span className="flex items-center gap-1.5 shrink-0">
                <span
                  className={cn(
                    "inline-block h-2 w-2 rounded-full",
                    config.status === "active" ? "bg-[#34c759]" : "bg-muted-foreground/40",
                  )}
                />
                <span className="text-[13px] text-muted-foreground">
                  {config.status === "active" ? "Active" : "Disabled"}
                </span>
              </span>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="section-label">WABA ID</p>
                <div className="flex items-center gap-2">
                  <p className="text-caption font-medium text-foreground">
                    {config.waba_id.slice(0, 8)}…
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyWabaId}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label="Copy WABA ID"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#34c759]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="section-label">Business ID</p>
                <p className="text-caption font-medium text-foreground">
                  {config.business_id ? `${config.business_id.slice(0, 8)}…` : "—"}
                </p>
              </div>

              <div>
                <p className="section-label">Phone Number ID</p>
                <p className="text-caption font-medium text-foreground">
                  {config.phone_number_id ? `${config.phone_number_id.slice(0, 8)}…` : "—"}
                </p>
              </div>

              <div>
                <p className="section-label">Connected since</p>
                <p className="text-caption font-medium text-foreground">
                  {config.created_at
                    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                        new Date(config.created_at),
                      )
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Webhook status panel */}
          <div className="dashboard-panel p-6 flex flex-col gap-4">
            {config.webhook_status === "healthy" ? (
              <>
                <div className="flex h-12 w-12 rounded-full bg-[#34c759]/10 items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-[#34c759]" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">Webhook Active</p>
                  <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                    Meta is delivering messages to Zentrik in real time.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 rounded-full bg-amber-400/10 items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">Webhook Status Unknown</p>
                  <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                    Messages may be delayed. Check your Meta app configuration.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Business profile */}
          <BusinessProfileCard displayPhone={config.display_phone_number} />

          {/* Danger zone */}
          <div className="dashboard-panel border border-destructive/20 p-6 lg:col-span-3">
            <p className="type-tile-heading text-destructive">Danger zone</p>
            <p className="mt-1 text-caption text-muted-foreground">
              Disconnect WhatsApp. This will stop all automated messaging immediately.
            </p>
            <div className="mt-4">
              {confirming ? (
                <div className="flex items-center gap-3">
                  <span className="type-caption text-muted-foreground">Are you sure?</span>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={disconnectMutation.isPending}
                    onClick={handleDisconnect}
                  >
                    {disconnectMutation.isPending ? "Disconnecting…" : "Yes, disconnect"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive/5"
                  onClick={() => setConfirming(true)}
                >
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
