"use client";

import { ArrowDown, Check, Copy, Info } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SCORE_CATEGORIES } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { getSeverityBadgeClass } from "@/lib/score";
import { cn } from "@/lib/utils";
import type { Locale, Suggestion } from "@/types/evaluation";

interface SuggestionCardProps {
  suggestion: Suggestion;
  dict: Dictionary["dashboard"];
  locale: Locale;
}

const categoryLabel = (id: Suggestion["category"], locale: Locale): string =>
  SCORE_CATEGORIES.find((category) => category.id === id)?.label[locale] ?? id;

export const SuggestionCard = ({ suggestion, dict, locale }: SuggestionCardProps) => {
  const [copied, setCopied] = useState(false);
  const hasOriginal = suggestion.original.trim().length > 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(suggestion.suggestion);
      setCopied(true);
      toast.success(dict.copied);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(dict.copy);
    }
  };

  return (
    <article className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={cn("font-medium", getSeverityBadgeClass(suggestion.severity))}
          >
            {dict.severity[suggestion.severity]}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {categoryLabel(suggestion.category, locale)}
          </span>
        </div>
        <Button type="button" variant="ghost" size="xs" onClick={handleCopy} aria-label={dict.copy}>
          {copied ? (
            <Check className="size-3" aria-hidden="true" />
          ) : (
            <Copy className="size-3" aria-hidden="true" />
          )}
          {copied ? dict.copied : dict.copy}
        </Button>
      </div>

      <div className="mt-3 space-y-3">
        {hasOriginal ? (
          <>
            <div className="rounded-lg border border-red-200/70 bg-red-50/60 p-3 dark:border-red-900/40 dark:bg-red-950/20">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">
                {dict.before}
              </p>
              <p className="text-sm text-foreground/80">{suggestion.original}</p>
            </div>
            <div className="flex justify-center">
              <ArrowDown className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
          </>
        ) : null}

        <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/60 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            {hasOriginal ? dict.after : dict.recommendedAddition}
          </p>
          <p className="text-sm text-foreground">{suggestion.suggestion}</p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        {suggestion.explanation}
      </p>
    </article>
  );
};
