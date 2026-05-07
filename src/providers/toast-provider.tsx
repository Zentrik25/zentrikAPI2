"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:rounded-lg group-[.toaster]:border-border group-[.toaster]:bg-card group-[.toaster]:text-card-foreground group-[.toaster]:shadow-apple-card",
          title: "group-[.toast]:text-caption group-[.toast]:font-medium",
          description:
            "group-[.toast]:text-micro group-[.toast]:text-muted-foreground",
        },
      }}
    />
  );
}
