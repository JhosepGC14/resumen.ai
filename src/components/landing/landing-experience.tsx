"use client";

import { ShieldCheck, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { UserMenu } from "@/components/auth/user-menu";
import { ResumeEvaluator } from "@/components/evaluation/resume-evaluator";
import { LocaleToggle } from "@/components/locale-toggle";
import { APP_NAME, DEFAULT_LOCALE } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/types/evaluation";

interface LandingExperienceProps {
  userEmail?: string | null;
  isPro?: boolean;
  billingEnabled?: boolean;
}

export const LandingExperience = ({
  userEmail = null,
  isPro = false,
  billingEnabled = false,
}: LandingExperienceProps) => {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const dict = useMemo(() => getDictionary(locale), [locale]);
  const isAuthenticated = Boolean(userEmail);

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center blur-3xl"
      >
        <div className="aspect-[1.5] w-[64rem] bg-gradient-to-tr from-primary/15 via-primary/5 to-transparent opacity-70" />
      </div>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
          {APP_NAME}
        </span>
        <div className="flex items-center gap-2">
          <LocaleToggle locale={locale} onChange={setLocale} label={dict.localeSwitchLabel} />
          <UserMenu
            email={userEmail}
            labels={{
              signIn: dict.auth.signIn,
              account: dict.auth.account,
              signOut: dict.auth.signOut,
            }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-6 pb-24 pt-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          {dict.hero.badge}
        </span>

        <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          {dict.hero.titleLead}{" "}
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {dict.hero.titleHighlight}
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
          {dict.hero.subtitle}
        </p>

        <div className="mt-10 w-full">
          <ResumeEvaluator
            locale={locale}
            dict={dict}
            isAuthenticated={isAuthenticated}
            isPro={isPro}
            billingEnabled={billingEnabled}
          />
        </div>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
          {dict.trust.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/60" />
              {item}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
};
