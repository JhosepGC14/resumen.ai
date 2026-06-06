"use client";

import { useMemo, useState } from "react";
import { SuggestionCard } from "@/components/dashboard/suggestion-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SCORE_CATEGORIES } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { SEVERITY_ORDER } from "@/lib/score";
import type { Locale, ScoreCategoryId, Suggestion } from "@/types/evaluation";

interface SuggestionsListProps {
  suggestions: Suggestion[];
  dict: Dictionary["dashboard"];
  locale: Locale;
}

type Filter = ScoreCategoryId | "all";

export const SuggestionsList = ({ suggestions, dict, locale }: SuggestionsListProps) => {
  const [filter, setFilter] = useState<Filter>("all");

  const sorted = useMemo(
    () => [...suggestions].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]),
    [suggestions],
  );

  const visible = useMemo(
    () =>
      filter === "all" ? sorted : sorted.filter((suggestion) => suggestion.category === filter),
    [sorted, filter],
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {dict.suggestionsTitle}
        </h3>
        <span className="text-xs text-muted-foreground">
          {suggestions.length}{" "}
          {suggestions.length === 1 ? dict.suggestionsUnit.one : dict.suggestionsUnit.other}
        </span>
      </div>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <TabsList>
          <TabsTrigger value="all">{dict.filterAll}</TabsTrigger>
          {SCORE_CATEGORIES.map((category) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.label[locale]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {visible.map((suggestion) => (
          <SuggestionCard key={suggestion.id} suggestion={suggestion} dict={dict} locale={locale} />
        ))}
      </div>
    </section>
  );
};
