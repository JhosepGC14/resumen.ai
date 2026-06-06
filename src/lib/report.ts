import { APP_NAME, SCORE_CATEGORIES } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { getReadinessLevel } from "@/lib/score";
import type { EvaluationResult, Locale, ScoreCategoryId } from "@/types/evaluation";

const categoryLabel = (id: ScoreCategoryId, locale: Locale): string =>
  SCORE_CATEGORIES.find((category) => category.id === id)?.label[locale] ?? id;

/**
 * Renders an evaluation as a portable Markdown document for download. Pure and
 * localized so it can run on the client without extra dependencies.
 */
export const buildReportMarkdown = (
  result: EvaluationResult,
  dict: Dictionary["dashboard"],
  locale: Locale,
  fileName?: string | null,
): string => {
  const lines: string[] = [];

  lines.push(`# ${APP_NAME} — ${dict.scoreTitle}`);
  if (fileName) lines.push(`> ${fileName}`);
  lines.push("");
  lines.push(
    `**${result.overallScore}/100 · ${dict.levels[getReadinessLevel(result.overallScore)]}**`,
  );
  lines.push("");

  lines.push(`## ${dict.summaryTitle}`);
  lines.push(result.summary);
  lines.push("");

  lines.push(`## ${dict.breakdownTitle}`);
  for (const category of result.categories) {
    lines.push(
      `- **${categoryLabel(category.id, locale)}:** ${category.score}/100 — ${category.summary}`,
    );
  }
  lines.push("");

  lines.push(`## ${dict.keywordsTitle}`);
  lines.push(`**${dict.detected}:** ${result.detectedKeywords.join(", ") || "—"}`);
  lines.push(`**${dict.missing}:** ${result.missingKeywords.join(", ") || "—"}`);
  lines.push("");

  lines.push(`## ${dict.suggestionsTitle}`);
  result.suggestions.forEach((suggestion, index) => {
    lines.push(
      `### ${index + 1}. [${dict.severity[suggestion.severity]}] ${categoryLabel(suggestion.category, locale)}`,
    );
    if (suggestion.original.trim()) {
      lines.push(`- **${dict.before}:** ${suggestion.original}`);
      lines.push(`- **${dict.after}:** ${suggestion.suggestion}`);
    } else {
      lines.push(`- **${dict.recommendedAddition}:** ${suggestion.suggestion}`);
    }
    lines.push(`- _${suggestion.explanation}_`);
    lines.push("");
  });

  return lines.join("\n").trim();
};
