import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

interface PaywallLockProps {
  dict: Dictionary["paywall"];
}

export const PaywallLock = ({ dict }: PaywallLockProps) => {
  return (
    <div className="flex flex-col items-center gap-5 py-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Lock className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">{dict.title}</h2>
        <p className="max-w-sm text-sm text-muted-foreground">{dict.subtitle}</p>
      </div>
      <Button type="button" disabled>
        {dict.button}
      </Button>
      <p className="text-xs text-muted-foreground">{dict.note}</p>
    </div>
  );
};
