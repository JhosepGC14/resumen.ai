"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EvaluationDashboard } from "@/components/dashboard/evaluation-dashboard";
import { EvaluationProgress, type StepState } from "@/components/evaluation/evaluation-progress";
import { PaywallLock } from "@/components/evaluation/paywall-lock";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UploadZone } from "@/components/upload/upload-zone";
import { EVALUATION_STEPS } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { extractTextFromPdf } from "@/lib/pdf";
import { hasFreeEvaluationRemaining, incrementEvaluationsUsed } from "@/lib/usage";
import type {
  EvaluateApiResponse,
  EvaluationResult,
  EvaluationStep,
  Locale,
} from "@/types/evaluation";

type Phase = "idle" | "processing" | "result" | "error" | "locked";

interface ResumeEvaluatorProps {
  locale: Locale;
  dict: Dictionary;
  isAuthenticated?: boolean;
  /** Pro users are exempt from the free-tier gate. */
  isPro?: boolean;
  /** Whether Stripe checkout is configured (controls the paywall CTA). */
  billingEnabled?: boolean;
}

const MIN_TEXT_LENGTH = 40;

const createInitialSteps = (): StepState[] =>
  EVALUATION_STEPS.map((step) => ({ id: step.id, status: "pending", progress: 0 }));

export const ResumeEvaluator = ({
  locale,
  dict,
  isAuthenticated = false,
  isPro = false,
  billingEnabled = false,
}: ResumeEvaluatorProps) => {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [steps, setSteps] = useState<StepState[]>(createInitialSteps);
  const [fileName, setFileName] = useState<string>("");
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const runIdRef = useRef(0);

  // Pro users skip the free-tier gate; everyone else gets one free run.
  const canEvaluate = useCallback(() => isPro || hasFreeEvaluationRemaining(), [isPro]);

  // Gate behind the free-tier limit once we can read localStorage.
  useEffect(() => {
    if (!canEvaluate()) {
      setPhase("locked");
    }
  }, [canEvaluate]);

  const patchStep = useCallback((id: EvaluationStep, patch: Partial<StepState>) => {
    setSteps((prev) => prev.map((step) => (step.id === id ? { ...step, ...patch } : step)));
  }, []);

  const rampStep = useCallback(
    (id: EvaluationStep, durationMs: number, runId: number, target = 100) =>
      new Promise<void>((resolve) => {
        const start = performance.now();
        const tick = () => {
          if (runIdRef.current !== runId) {
            resolve();
            return;
          }
          const ratio = Math.min(1, (performance.now() - start) / durationMs);
          patchStep(id, { progress: Math.round(ratio * target) });
          if (ratio < 1) {
            requestAnimationFrame(tick);
            return;
          }
          resolve();
        };
        requestAnimationFrame(tick);
      }),
    [patchStep],
  );

  const overallProgress = steps.reduce((total, step) => total + step.progress, 0) / steps.length;

  const reset = useCallback(() => {
    runIdRef.current += 1;
    setResult(null);
    setFileName("");
    setSteps(createInitialSteps());
    setPhase(canEvaluate() ? "idle" : "locked");
  }, [canEvaluate]);

  const runEvaluation = useCallback(
    async (file: File) => {
      if (!canEvaluate()) {
        setPhase("locked");
        return;
      }

      const runId = ++runIdRef.current;
      const isStale = () => runIdRef.current !== runId;

      setFileName(file.name);
      setResult(null);
      setSteps(createInitialSteps());
      setPhase("processing");

      try {
        // 1. Uploading
        patchStep("uploading", { status: "active" });
        await rampStep("uploading", 600, runId);
        if (isStale()) return;
        patchStep("uploading", { status: "done", progress: 100 });

        // 2. Extracting (real, client-side)
        patchStep("extracting", { status: "active" });
        const text = await extractTextFromPdf(file, ({ page, totalPages }) => {
          if (isStale()) return;
          patchStep("extracting", {
            progress: Math.round((page / totalPages) * 100),
          });
        });
        if (isStale()) return;
        if (text.length < MIN_TEXT_LENGTH) {
          patchStep("extracting", { status: "error" });
          setPhase("error");
          toast.error(dict.upload.errors.empty);
          return;
        }
        patchStep("extracting", { status: "done", progress: 100 });

        // 3. AI analysis (real API call, animated while we wait)
        patchStep("analyzing", { status: "active" });
        const responsePromise = fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, locale, fileName: file.name }),
        });
        await rampStep("analyzing", 1400, runId);
        const response = await responsePromise;
        if (isStale()) return;
        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.error ?? "Analysis request failed.");
        }
        const data = (await response.json()) as EvaluateApiResponse;
        patchStep("analyzing", { status: "done", progress: 100 });

        // 4. Generating report
        patchStep("generating", { status: "active" });
        await rampStep("generating", 700, runId);
        if (isStale()) return;
        patchStep("generating", { status: "done", progress: 100 });

        if (!isPro) incrementEvaluationsUsed();

        // Persisted → go to the shareable report; otherwise show inline.
        if (data.shareSlug) {
          router.push(`/r/${data.shareSlug}`);
          return;
        }
        setResult(data.result);
        setPhase("result");
      } catch {
        if (isStale()) return;
        setSteps((prev) =>
          prev.map((step) => (step.status === "active" ? { ...step, status: "error" } : step)),
        );
        setPhase("error");
        toast.error(dict.progress.errorTitle, {
          description: dict.progress.errorSubtitle,
        });
      }
    },
    [canEvaluate, dict, isPro, locale, patchStep, rampStep, router],
  );

  // The standalone dashboard renders its own cards; show it without a wrapper.
  if (phase === "result" && result) {
    return (
      <EvaluationDashboard
        result={result}
        locale={locale}
        dict={dict}
        fileName={fileName}
        shareUrl={null}
        onReset={reset}
      />
    );
  }

  const renderPhase = () => {
    if (phase === "locked") {
      return (
        <PaywallLock
          dict={dict.paywall}
          billingEnabled={billingEnabled}
          isAuthenticated={isAuthenticated}
        />
      );
    }

    if (phase === "processing") {
      return (
        <EvaluationProgress
          steps={steps}
          locale={locale}
          dict={dict.progress}
          overallProgress={overallProgress}
        />
      );
    }

    if (phase === "error") {
      return (
        <div className="flex flex-col items-center gap-5 py-6 text-center">
          <h2 className="text-xl font-semibold tracking-tight">{dict.progress.errorTitle}</h2>
          <p className="text-sm text-muted-foreground">{dict.progress.errorSubtitle}</p>
          <Button type="button" onClick={reset}>
            {dict.progress.retry}
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          {dict.upload.headline}
        </div>
        <UploadZone dict={dict.upload} onFileAccepted={runEvaluation} />
      </div>
    );
  };

  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="p-6 sm:p-8">{renderPhase()}</CardContent>
    </Card>
  );
};
