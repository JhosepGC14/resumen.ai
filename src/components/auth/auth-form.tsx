"use client";

import { useActionState, useState } from "react";
import { type AuthFormState, signInAction, signUpAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary } from "@/lib/i18n";

type Mode = "signin" | "signup";

interface AuthFormProps {
  dict: Dictionary["auth"];
}

export const AuthForm = ({ dict }: AuthFormProps) => {
  const [mode, setMode] = useState<Mode>("signin");
  const action = mode === "signin" ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState<AuthFormState | undefined, FormData>(
    action,
    undefined,
  );

  const isSignIn = mode === "signin";
  const handleToggle = () => setMode((prev) => (prev === "signin" ? "signup" : "signin"));

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {isSignIn ? dict.signInTitle : dict.signUpTitle}
        </h1>
        <p className="text-sm text-muted-foreground">{dict.subtitle}</p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-2 text-left">
          <Label htmlFor="email">{dict.email}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="space-y-2 text-left">
          <Label htmlFor="password">{dict.password}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignIn ? "current-password" : "new-password"}
            minLength={8}
            required
          />
        </div>

        {state?.error ? (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        ) : null}

        {state?.message ? (
          <p className="text-sm text-emerald-600 dark:text-emerald-400" role="status">
            {state.message}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {isSignIn ? dict.signIn : dict.signUp}
        </Button>
      </form>

      <button
        type="button"
        onClick={handleToggle}
        className="w-full text-center text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {isSignIn ? dict.toggleToSignUp : dict.toggleToSignIn}
      </button>
    </div>
  );
};
