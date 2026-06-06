"use client";

import { SUPPORTED_LOCALES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types/evaluation";

interface LocaleToggleProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
  label: string;
}

const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  es: "ES",
};

export const LocaleToggle = ({ locale, onChange, label }: LocaleToggleProps) => {
  return (
    <fieldset className="inline-flex min-w-0 items-center rounded-full border bg-background p-0.5">
      <legend className="sr-only">{label}</legend>
      {SUPPORTED_LOCALES.map((value) => {
        const isActive = value === locale;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {LOCALE_LABELS[value]}
          </button>
        );
      })}
    </fieldset>
  );
};
