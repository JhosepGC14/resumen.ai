"use client";

import { LayoutDashboard, LogIn, LogOut } from "lucide-react";
import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

interface UserMenuLabels {
  signIn: string;
  account: string;
  signOut: string;
}

interface UserMenuProps {
  email: string | null;
  labels: UserMenuLabels;
}

export const UserMenu = ({ email, labels }: UserMenuProps) => {
  if (!email) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/login">
          <LogIn className="size-4" aria-hidden="true" />
          {labels.signIn}
        </Link>
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost" size="sm" className="max-w-[10rem]">
        <Link href="/account" title={email}>
          <LayoutDashboard className="size-4" aria-hidden="true" />
          <span className="truncate">{labels.account}</span>
        </Link>
      </Button>
      <form action={signOutAction}>
        <Button
          type="submit"
          variant="ghost"
          size="icon"
          aria-label={labels.signOut}
          title={labels.signOut}
        >
          <LogOut className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
};
