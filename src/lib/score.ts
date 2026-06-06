import type { SuggestionSeverity } from "@/types/evaluation";

export type ReadinessLevel = "excellent" | "good" | "fair" | "poor";

/** Maps a 0-100 score to a readiness band. */
export const getReadinessLevel = (score: number): ReadinessLevel => {
  if (score >= 80) return "excellent";
  if (score >= 60) return "good";
  if (score >= 40) return "fair";
  return "poor";
};

/** Tailwind text color for a score band (used as `currentColor` for the ring). */
export const getScoreTextClass = (score: number): string => {
  const level = getReadinessLevel(score);
  if (level === "excellent") return "text-emerald-600 dark:text-emerald-400";
  if (level === "good") return "text-sky-600 dark:text-sky-400";
  if (level === "fair") return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
};

/** Tailwind background for a category progress bar. */
export const getScoreBarClass = (score: number): string => {
  const level = getReadinessLevel(score);
  if (level === "excellent") return "bg-emerald-500";
  if (level === "good") return "bg-sky-500";
  if (level === "fair") return "bg-amber-500";
  return "bg-red-500";
};

/** Badge styling per suggestion severity. */
export const getSeverityBadgeClass = (severity: SuggestionSeverity): string => {
  if (severity === "critical") {
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300";
  }
  if (severity === "warning") {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300";
  }
  return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300";
};

/** Sort order so critical issues surface first. */
export const SEVERITY_ORDER: Record<SuggestionSeverity, number> = {
  critical: 0,
  warning: 1,
  info: 2,
};
