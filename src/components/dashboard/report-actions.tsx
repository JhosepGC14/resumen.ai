"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { ShareButton } from "@/components/dashboard/share-button";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";
import { buildReportMarkdown } from "@/lib/report";
import type { EvaluationResult, Locale } from "@/types/evaluation";

interface ReportActionsProps {
  result: EvaluationResult;
  locale: Locale;
  dict: Dictionary["dashboard"];
  shareUrl: string | null;
  fileName?: string | null;
}

const toBaseName = (fileName?: string | null): string => {
  if (!fileName) return "resumen-ai-report";
  return (
    fileName
      .replace(/\.pdf$/i, "")
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "resumen-ai-report"
  );
};

export const ReportActions = ({ result, locale, dict, shareUrl, fileName }: ReportActionsProps) => {
  const handleDownload = () => {
    const markdown = buildReportMarkdown(result, dict, locale, fileName);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${toBaseName(fileName)}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success(dict.downloadStarted);
  };

  return (
    <>
      <ShareButton shareUrl={shareUrl} dict={dict} />
      <Button type="button" variant="outline" onClick={handleDownload}>
        <Download className="size-4" aria-hidden="true" />
        {dict.download}
      </Button>
    </>
  );
};
