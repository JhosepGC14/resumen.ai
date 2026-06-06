"use client";

import { FileText, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";
import { KeywordLists } from "@/components/dashboard/keyword-lists";
import { ReportActions } from "@/components/dashboard/report-actions";
import { ScoreRing } from "@/components/dashboard/score-ring";
import { SuggestionsList } from "@/components/dashboard/suggestions-list";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Dictionary } from "@/lib/i18n";
import { getReadinessLevel, getScoreTextClass } from "@/lib/score";
import { cn } from "@/lib/utils";
import type { EvaluationResult, Locale } from "@/types/evaluation";

interface EvaluationDashboardProps {
  result: EvaluationResult;
  locale: Locale;
  dict: Dictionary;
  fileName?: string | null;
  shareUrl?: string | null;
  /** When provided, "new evaluation" resets in place; otherwise links home. */
  onReset?: () => void;
  /** Shows the "evaluate your own" CTA (used on public share pages). */
  showCta?: boolean;
}

export const EvaluationDashboard = ({
  result,
  locale,
  dict,
  fileName,
  shareUrl,
  onReset,
  showCta = false,
}: EvaluationDashboardProps) => {
  const level = getReadinessLevel(result.overallScore);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
          <ScoreRing score={result.overallScore} label={dict.dashboard.scoreTitle} />
          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                {dict.dashboard.scoreTitle}
              </p>
              <p
                className={cn(
                  "text-2xl font-bold tracking-tight",
                  getScoreTextClass(result.overallScore),
                )}
              >
                {dict.dashboard.levels[level]}
              </p>
            </div>
            {fileName ? (
              <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
                <FileText className="size-4" aria-hidden="true" />
                <span className="max-w-[18rem] truncate">{fileName}</span>
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:justify-start">
              <ReportActions
                result={result}
                locale={locale}
                dict={dict.dashboard}
                shareUrl={shareUrl ?? null}
                fileName={fileName}
              />
              {onReset ? (
                <Button type="button" variant="ghost" onClick={onReset}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {dict.dashboard.newEvaluation}
                </Button>
              ) : (
                <Link href="/" className={cn(buttonVariants({ variant: "ghost" }))}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {dict.dashboard.newEvaluation}
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {dict.dashboard.summaryTitle}
          </h3>
          <p className="text-sm leading-relaxed text-foreground/90">{result.summary}</p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <CategoryBreakdown
              categories={result.categories}
              locale={locale}
              title={dict.dashboard.breakdownTitle}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <KeywordLists
              detected={result.detectedKeywords}
              missing={result.missingKeywords}
              dict={dict.dashboard}
            />
          </CardContent>
        </Card>
      </div>

      <SuggestionsList suggestions={result.suggestions} dict={dict.dashboard} locale={locale} />

      {showCta ? (
        <>
          <Separator />
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <p className="flex items-center gap-2 text-base font-medium">
              <Sparkles className="size-5 text-primary" aria-hidden="true" />
              {dict.dashboard.ctaTitle}
            </p>
            <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
              {dict.dashboard.ctaButton}
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
};
