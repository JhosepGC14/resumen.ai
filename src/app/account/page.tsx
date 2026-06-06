import { ArrowLeft, CheckCircle2, FileText, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createCheckoutSession, createPortalSession } from "@/app/billing/actions";
import { UserMenu } from "@/components/auth/user-menu";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { getUserPlan } from "@/lib/billing";
import { isStripeConfigured } from "@/lib/config";
import { APP_NAME, DEFAULT_LOCALE } from "@/lib/constants";
import { getEvaluationsForUser } from "@/lib/evaluations";
import { getDictionary } from "@/lib/i18n";
import { getScoreTextClass } from "@/lib/score";

export const metadata: Metadata = {
  title: "My account",
};

interface AccountPageProps {
  searchParams: Promise<{ upgraded?: string }>;
}

const formatDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const AccountPage = async ({ searchParams }: AccountPageProps) => {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const dict = getDictionary(DEFAULT_LOCALE);
  const [{ upgraded }, plan, evaluations] = await Promise.all([
    searchParams,
    getUserPlan(user.id),
    getEvaluationsForUser(user.id),
  ]);

  const isPro = plan === "pro";
  const billingEnabled = isStripeConfigured();

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight transition-colors hover:text-primary"
        >
          {APP_NAME}
        </Link>
        <UserMenu
          email={user.email ?? null}
          labels={{
            signIn: dict.auth.signIn,
            account: dict.auth.account,
            signOut: dict.auth.signOut,
          }}
        />
      </header>

      <main className="mx-auto w-full max-w-4xl px-6 pb-24">
        {upgraded ? (
          <Alert className="mb-6 border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            <AlertDescription>{dict.auth.upgradedToast}</AlertDescription>
          </Alert>
        ) : null}

        <Card className="mb-8">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {dict.auth.planLabel}
                </p>
                <p className="font-semibold">{isPro ? dict.auth.planPro : dict.auth.planFree}</p>
              </div>
            </div>

            {billingEnabled ? (
              <form action={isPro ? createPortalSession : createCheckoutSession}>
                <Button type="submit" variant={isPro ? "outline" : "default"}>
                  {isPro ? dict.auth.manageBilling : dict.auth.upgradeCta}
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>

        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">{dict.auth.historyTitle}</h1>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {dict.auth.backToApp}
          </Link>
        </div>

        {evaluations.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
              <FileText className="size-8 opacity-60" aria-hidden="true" />
              <p className="text-sm">{dict.auth.noEvaluations}</p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {evaluations.map((evaluation) => (
              <li key={evaluation.id}>
                <Link
                  href={`/r/${evaluation.shareSlug}`}
                  className="block rounded-xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent/40"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {evaluation.fileName ?? dict.auth.viewReport}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(evaluation.createdAt, evaluation.locale)}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`shrink-0 text-base font-semibold ${getScoreTextClass(evaluation.overallScore)}`}
                    >
                      {evaluation.overallScore}
                    </Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default AccountPage;
