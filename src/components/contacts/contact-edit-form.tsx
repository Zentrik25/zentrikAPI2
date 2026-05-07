"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateCustomerSchema, type CustomerProfile, type UpdateCustomerInput } from "@/features/contacts/types";
import { useUpdateContact } from "@/features/contacts/hooks/use-contacts";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface ContactEditFormProps {
  contact: CustomerProfile;
  workspaceId: string;
}

export function ContactEditForm({ contact, workspaceId }: ContactEditFormProps) {
  const mutation = useUpdateContact(workspaceId, contact.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateCustomerInput>({
    resolver: zodResolver(updateCustomerSchema),
    defaultValues: {
      display_name: contact.display_name ?? undefined,
      notes_summary: contact.notes_summary ?? null,
      preferred_language: contact.preferred_language,
    },
  });

  useEffect(() => {
    reset({
      display_name: contact.display_name ?? undefined,
      notes_summary: contact.notes_summary ?? null,
      preferred_language: contact.preferred_language,
    });
  }, [contact, reset]);

  async function onSubmit(data: UpdateCustomerInput) {
    await mutation.mutateAsync(data);
    reset(data);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="display-name">Display Name</Label>
        <Input
          id="display-name"
          placeholder="Customer name"
          {...register("display_name")}
        />
        {errors.display_name && (
          <p className="text-[12px] text-destructive">{errors.display_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="preferred-language">Language</Label>
        <Input
          id="preferred-language"
          placeholder="en"
          maxLength={16}
          {...register("preferred_language")}
        />
        <p className="text-[12px] text-muted-foreground">2-letter ISO language code (e.g. en, es, fr)</p>
        {errors.preferred_language && (
          <p className="text-[12px] text-destructive">{errors.preferred_language.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes-summary">Notes</Label>
        <textarea
          id="notes-summary"
          rows={4}
          className="form-control resize-y min-h-[96px]"
          placeholder="Key facts about this contact..."
          {...register("notes_summary")}
        />
        {errors.notes_summary && (
          <p className="text-[12px] text-destructive">{errors.notes_summary.message}</p>
        )}
      </div>

      <Button
        type="submit"
        size="pill"
        disabled={!isDirty || isSubmitting || mutation.isPending}
      >
        {(isSubmitting || mutation.isPending) && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        Save Changes
      </Button>
    </form>
  );
}
