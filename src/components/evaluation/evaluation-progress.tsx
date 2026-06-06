"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { EVALUATION_STEPS } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { EvaluationStep, Locale } from "@/types/evaluation";

export type StepStatus = "pending" | "active" | "done" | "error";

export interface StepState {
  id: EvaluationStep;
  status: StepStatus;
  /** 0-100 progress for this individual step. */
  progress: number;
}

interface EvaluationProgressProps {
  steps: StepState[];
  locale: Locale;
  dict: Dictionary["progress"];
  /** 0-100 aggregate progress across all steps. */
  overallProgress: number;
}

const stepLabel = (id: EvaluationStep, locale: Locale): string =>
  EVALUATION_STEPS.find((step) => step.id === id)?.label[locale] ?? id;

const StepIcon = ({ status, index }: { status: StepStatus; index: number }) => {
  if (status === "done") {
    return <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />;
  }
  if (status === "active") {
    return <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />;
  }
  if (status === "error") {
    return <AlertCircle className="size-5 text-destructive" aria-hidden="true" />;
  }
  return (
    <span className="text-sm font-medium text-muted-foreground tabular-nums">{index + 1}</span>
  );
};

export const EvaluationProgress = ({
  steps,
  locale,
  dict,
  overallProgress,
}: EvaluationProgressProps) => {
  return (
    <section aria-live="polite" aria-busy="true" className="w-full space-y-8">
      <div className="space-y-3 text-center">
        <h2 className="text-xl font-semibold tracking-tight">{dict.title}</h2>
        <p className="text-sm text-muted-foreground">{dict.subtitle}</p>
        <div className="mx-auto h-2 w-full max-w-sm overflow-hidden rounded-full bg-primary/15">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, overallProgress))}%` }}
          />
        </div>
      </div>

      <ol className="space-y-3">
        {steps.map((step, index) => {
          const isActive = step.status === "active";
          const isDone = step.status === "done";
          const isError = step.status === "error";

          return (
            <li
              key={step.id}
              className={cn(
                "flex items-center gap-4 rounded-xl border p-4 transition-colors",
                isActive && "border-primary/40 bg-primary/5",
                isDone && "border-border bg-muted/40",
                isError && "border-destructive/40 bg-destructive/5",
                step.status === "pending" && "border-border opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border bg-background",
                  isActive && "border-primary/50",
                  isError && "border-destructive/50",
                )}
              >
                <StepIcon status={step.status} index={index} />
              </span>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-medium",
                    !isActive && !isDone && !isError && "text-muted-foreground",
                  )}
                >
                  {stepLabel(step.id, locale)}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-300 ease-out",
                      isError ? "bg-destructive" : "bg-primary",
                    )}
                    style={{
                      width: `${Math.min(100, Math.max(0, step.progress))}%`,
                    }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
