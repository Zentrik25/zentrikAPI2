"use client";

import { cn } from "@/lib/cn";
import { Check } from "lucide-react";
import type { OnboardingStepKey } from "@/features/onboarding/types";
import { ONBOARDING_STEPS } from "@/features/onboarding/types";

interface StepperProps {
  currentStep: OnboardingStepKey;
  completedSteps: Set<OnboardingStepKey>;
  failedStep?: OnboardingStepKey | null;
}

export function Stepper({
  currentStep,
  completedSteps,
  failedStep,
}: StepperProps) {
  const currentIndex = ONBOARDING_STEPS.findIndex(
    (s) => s.key === currentStep,
  );

  return (
    <nav aria-label="Onboarding progress" className="mb-10">
      <ol className="flex items-start gap-0">
        {ONBOARDING_STEPS.map((step, index) => {
          const isCompleted = completedSteps.has(step.key);
          const isActive = step.key === currentStep;
          const isFailed = step.key === failedStep;
          const isFuture = index > currentIndex;

          return (
            <li
              key={step.key}
              className={cn(
                "flex-1 flex flex-col items-center gap-2 relative",
                isFuture && "opacity-40",
              )}
            >
              {/* Connector line */}
              {index > 0 && (
                <div
                  className={cn(
                    "absolute right-1/2 top-4 h-px w-full -translate-y-1/2",
                    isCompleted ? "bg-primary" : "bg-border",
                  )}
                  aria-hidden
                />
              )}

              {/* Circle */}
              <div
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-200",
                  isCompleted &&
                    "border-primary bg-primary text-primary-foreground",
                  isActive && "border-primary bg-primary/10 text-primary scale-110",
                  isFailed && "border-destructive bg-destructive/10 text-destructive",
                  isFuture && "border-border bg-transparent text-muted-foreground",
                  !isCompleted &&
                    !isActive &&
                    !isFailed &&
                    !isFuture &&
                    "border-border bg-transparent text-muted-foreground",
                )}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="type-micro font-medium">{step.number}</span>
                )}
              </div>

              {/* Label */}
              <span
                className={cn(
                  "type-micro text-center hidden sm:block",
                  (isActive || isCompleted) && "font-medium text-foreground",
                  isFailed && "text-destructive",
                  isFuture && "text-muted-foreground",
                  !isActive && !isCompleted && !isFailed && !isFuture && "text-muted-foreground",
                )}
              >
                {step.label}
              </span>

              {/* Mobile label for active step only */}
              <span
                className={cn(
                  "type-micro text-center sm:hidden",
                  isActive && "font-medium text-foreground",
                  !isActive && "hidden",
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
