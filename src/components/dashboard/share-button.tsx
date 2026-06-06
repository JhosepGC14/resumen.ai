"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

interface ShareButtonProps {
  shareUrl: string | null;
  dict: Dictionary["dashboard"];
}

export const ShareButton = ({ shareUrl, dict }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  if (!shareUrl) {
    return (
      <Button
        type="button"
        variant="outline"
        className="text-muted-foreground"
        onClick={() => toast.info(dict.shareUnavailable)}
      >
        <Share2 className="size-4" aria-hidden="true" />
        {dict.share}
      </Button>
    );
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(dict.shareCopied);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(dict.share);
    }
  };

  return (
    <Button type="button" variant="outline" onClick={handleShare}>
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Link2 className="size-4" aria-hidden="true" />
      )}
      {dict.share}
    </Button>
  );
};
