import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME, DEFAULT_LOCALE } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Sign in",
};

const LoginPage = async () => {
  const user = await getCurrentUser();
  if (user) {
    redirect("/account");
  }

  const dict = getDictionary(DEFAULT_LOCALE);

  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center justify-center px-6 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center blur-3xl"
      >
        <div className="aspect-[1.5] w-[64rem] bg-gradient-to-tr from-primary/15 via-primary/5 to-transparent opacity-70" />
      </div>

      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-lg font-semibold tracking-tight transition-colors hover:text-primary"
      >
        <Sparkles className="size-5 text-primary" aria-hidden="true" />
        {APP_NAME}
      </Link>

      <Card className="w-full max-w-sm border-border/70 shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <AuthForm dict={dict.auth} />
        </CardContent>
      </Card>

      <Link
        href="/"
        className="mt-6 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {dict.auth.backToApp}
      </Link>
    </div>
  );
};

export default LoginPage;
