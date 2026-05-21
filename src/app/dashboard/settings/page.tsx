"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Eye, EyeOff, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
  useDeleteAccount,
} from "@/features/auth/hooks/use-profile";

const profileSchema = z.object({
  full_name: z.string().min(1, "Name is required").max(255),
  email: z.string().email("Valid email required"),
  phone_number: z.string().max(50).optional().or(z.literal("")),
  whatsapp_number: z.string().max(50).optional().or(z.literal("")),
  bio: z.string().max(500).optional().or(z.literal("")),
  current_password: z.string().optional(),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(8, "Minimum 8 characters")
      .regex(/[A-Z]/, "At least one uppercase letter")
      .regex(/[0-9]/, "At least one digit"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

const inputClass =
  "w-full rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-3.5 py-2.5 text-[15px] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.3)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/20 focus:border-[#0071e3] transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

const labelClass = "block text-[13px] font-medium text-[#1d1d1f]";

const cardClass =
  "max-w-xl rounded-xl border border-[rgba(0,0,0,0.08)] bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06)]";

export default function SettingsPage() {
  const { data: profile, isLoading, isError, refetch } = useProfile();
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const deleteAccount = useDeleteAccount();

  const [deleting, setDeleting] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone_number: "",
      whatsapp_number: "",
      bio: "",
      current_password: "",
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", new_password: "", confirm_password: "" },
  });

  const { reset: resetProfile } = profileForm;

  useEffect(() => {
    if (profile) {
      resetProfile({
        full_name: profile.full_name,
        email: profile.email,
        phone_number: profile.phone_number ?? "",
        whatsapp_number: profile.whatsapp_number ?? "",
        bio: profile.bio ?? "",
      });
      if (profile.avatar_url) setAvatarPreview(profile.avatar_url);
    }
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const watchedEmail = profileForm.watch("email");
  const emailChanged = profile != null && watchedEmail !== profile.email;

  function onProfileSubmit(data: ProfileFormData) {
    updateProfile.mutate({
      full_name: data.full_name,
      email: emailChanged ? data.email : undefined,
      phone_number: data.phone_number || null,
      whatsapp_number: data.whatsapp_number || null,
      bio: data.bio || null,
      current_password: data.current_password || undefined,
    });
  }

  function onPasswordSubmit(data: PasswordFormData) {
    updatePassword.mutate(
      { current_password: data.current_password, new_password: data.new_password },
      { onSuccess: () => passwordForm.reset() },
    );
  }

  function onAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    uploadAvatar.mutate(file);
  }

  const initials = profile
    ? (profile.full_name || profile.email).charAt(0).toUpperCase()
    : "?";

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account and preferences." />

      {isLoading && (
        <div className="space-y-6">
          {[4, 4, 2].map((rows, i) => (
            <div key={i} className={cardClass}>
              <div className="mb-5 h-5 w-28 animate-pulse rounded-md bg-[rgba(0,0,0,0.07)]" />
              <div className="space-y-4">
                {Array.from({ length: rows }).map((_, j) => (
                  <div key={j} className="h-10 w-full animate-pulse rounded-lg bg-[rgba(0,0,0,0.07)]" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <div className={cardClass}>
          <p className="text-[15px] font-medium text-[#1d1d1f]">Failed to load settings</p>
          <p className="mt-1 text-[13px] text-[rgba(0,0,0,0.5)]">Could not retrieve your account details.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-[rgba(0,0,0,0.04)] transition-colors"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && profile && (
        <div className="space-y-6">

          {/* Avatar */}
          <div className={cardClass}>
            <div className="mb-5">
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">Profile picture</h3>
              <p className="mt-0.5 text-[13px] text-[rgba(0,0,0,0.5)]">
                JPEG, PNG, WebP or GIF — max 5 MB.
              </p>
            </div>
            <div className="flex items-center gap-5">
              <div className="relative h-20 w-20 shrink-0">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="h-20 w-20 rounded-full object-cover border border-[rgba(0,0,0,0.1)]"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#6366f1]/[0.12] text-[28px] font-semibold text-[#6366f1]">
                    {initials}
                  </div>
                )}
                {uploadAvatar.isPending && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                    <Loader2 className="h-5 w-5 animate-spin text-white" />
                  </div>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={onAvatarChange}
                />
                <button
                  type="button"
                  disabled={uploadAvatar.isPending}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-[rgba(0,0,0,0.04)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Camera className="h-4 w-4" />
                  Change photo
                </button>
              </div>
            </div>
          </div>

          {/* Profile */}
          <div className={cardClass}>
            <div className="mb-5">
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">Profile</h3>
              <p className="mt-0.5 text-[13px] text-[rgba(0,0,0,0.5)]">
                Update your personal information.
              </p>
            </div>

            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="full_name" className={labelClass}>Full name</label>
                <input
                  id="full_name"
                  placeholder="Your full name"
                  className={inputClass}
                  {...profileForm.register("full_name")}
                />
                {profileForm.formState.errors.full_name && (
                  <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.full_name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className={labelClass}>Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className={inputClass}
                  {...profileForm.register("email")}
                />
                {profileForm.formState.errors.email && (
                  <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="phone_number" className={labelClass}>Phone number</label>
                  <input
                    id="phone_number"
                    type="tel"
                    placeholder="+1 555 000 0000"
                    className={inputClass}
                    {...profileForm.register("phone_number")}
                  />
                  {profileForm.formState.errors.phone_number && (
                    <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.phone_number.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="whatsapp_number" className={labelClass}>WhatsApp number</label>
                  <input
                    id="whatsapp_number"
                    type="tel"
                    placeholder="+1 555 000 0000"
                    className={inputClass}
                    {...profileForm.register("whatsapp_number")}
                  />
                  {profileForm.formState.errors.whatsapp_number && (
                    <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.whatsapp_number.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bio" className={labelClass}>Bio</label>
                <textarea
                  id="bio"
                  rows={3}
                  placeholder="Tell us a little about yourself..."
                  className={`${inputClass} resize-none`}
                  {...profileForm.register("bio")}
                />
                {profileForm.formState.errors.bio && (
                  <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.bio.message}</p>
                )}
              </div>

              {emailChanged && (
                <div className="space-y-1.5">
                  <label htmlFor="profile_current_password" className={labelClass}>
                    Current password{" "}
                    <span className="font-normal text-[rgba(0,0,0,0.45)]">(required to change email)</span>
                  </label>
                  <div className="relative">
                    <input
                      id="profile_current_password"
                      type={showProfilePassword ? "text" : "password"}
                      className={`${inputClass} pr-10`}
                      {...profileForm.register("current_password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowProfilePassword((v) => !v)}
                      className="absolute inset-y-0 right-3 flex items-center text-[rgba(0,0,0,0.35)] hover:text-[rgba(0,0,0,0.6)] transition-colors"
                      tabIndex={-1}
                    >
                      {showProfilePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {profileForm.formState.errors.current_password && (
                    <p className="text-[12px] text-[#ff3b30]">{profileForm.formState.errors.current_password.message}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={!profileForm.formState.isDirty || updateProfile.isPending}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {updateProfile.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save changes
              </button>
            </form>
          </div>

          {/* Password */}
          <div className={cardClass}>
            <div className="mb-5">
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">Password</h3>
              <p className="mt-0.5 text-[13px] text-[rgba(0,0,0,0.5)]">Change your account password.</p>
            </div>

            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="current_password" className={labelClass}>Current password</label>
                <div className="relative">
                  <input
                    id="current_password"
                    type={showCurrentPassword ? "text" : "password"}
                    className={`${inputClass} pr-10`}
                    {...passwordForm.register("current_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((v) => !v)}
                    className="absolute inset-y-0 right-3 flex items-center text-[rgba(0,0,0,0.35)] hover:text-[rgba(0,0,0,0.6)] transition-colors"
                    tabIndex={-1}
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordForm.formState.errors.current_password && (
                  <p className="text-[12px] text-[#ff3b30]">{passwordForm.formState.errors.current_password.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new_password" className={labelClass}>New password</label>
                <div className="relative">
                  <input
                    id="new_password"
                    type={showNewPassword ? "text" : "password"}
                    className={`${inputClass} pr-10`}
                    {...passwordForm.register("new_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    className="absolute inset-y-0 right-3 flex items-center text-[rgba(0,0,0,0.35)] hover:text-[rgba(0,0,0,0.6)] transition-colors"
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordForm.formState.errors.new_password && (
                  <p className="text-[12px] text-[#ff3b30]">{passwordForm.formState.errors.new_password.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirm_password" className={labelClass}>Confirm new password</label>
                <div className="relative">
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    className={`${inputClass} pr-10`}
                    {...passwordForm.register("confirm_password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute inset-y-0 right-3 flex items-center text-[rgba(0,0,0,0.35)] hover:text-[rgba(0,0,0,0.6)] transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordForm.formState.errors.confirm_password && (
                  <p className="text-[12px] text-[#ff3b30]">{passwordForm.formState.errors.confirm_password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={!passwordForm.formState.isDirty || updatePassword.isPending}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {updatePassword.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save changes
              </button>
            </form>
          </div>

          {/* Danger zone */}
          <div className="max-w-xl rounded-xl border border-[#ef4444]/25 bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
            <div className="mb-5">
              <h3 className="text-[17px] font-semibold text-[#ef4444]">Danger zone</h3>
              <p className="mt-0.5 text-[13px] text-[rgba(0,0,0,0.5)]">
                Permanently delete your account and all associated data. This cannot be undone.
              </p>
            </div>

            {!deleting ? (
              <button
                type="button"
                onClick={() => setDeleting(true)}
                className="rounded-lg border border-[#ef4444] bg-white px-4 py-2 text-[13px] font-medium text-[#ef4444] hover:bg-[#ef4444]/[0.06] transition-colors"
              >
                Delete account
              </button>
            ) : (
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter your current password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className={inputClass}
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={deleteAccount.isPending}
                    onClick={() => deleteAccount.mutate(deletePassword)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#ef4444] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#d70015] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {deleteAccount.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDeleting(false); setDeletePassword(""); }}
                    className="rounded-lg px-4 py-2 text-[13px] font-medium text-[rgba(0,0,0,0.55)] hover:bg-[rgba(0,0,0,0.05)] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
