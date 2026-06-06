import type { EvaluationStep, Locale, ScoreCategoryId } from "@/types/evaluation";

/** Default app metadata. */
export const APP_NAME = "resumen.ai";
export const APP_DESCRIPTION =
  "AI-powered resume evaluator scoring CVs against ATS standards and Harvard formatting recommendations.";

/** Supported UI/analysis locales. */
export const SUPPORTED_LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";

/** Number of free evaluations granted before the paywall is shown. */
export const FREE_EVALUATION_LIMIT = 1;

/** Cookie/localStorage key used to track anonymous usage in the MVP. */
export const USAGE_STORAGE_KEY = "resumenai_evaluations_used";

/** Upload constraints. */
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_FILE_TYPES = ["application/pdf"] as const;

/**
 * Ordered processing steps with display metadata, used to drive the animated
 * progress UI. Order here is the source of truth for the pipeline sequence.
 */
export const EVALUATION_STEPS: ReadonlyArray<{
  id: EvaluationStep;
  label: Record<Locale, string>;
}> = [
  {
    id: "uploading",
    label: { en: "Uploading", es: "Subiendo" },
  },
  {
    id: "extracting",
    label: { en: "Extracting text", es: "Extrayendo texto" },
  },
  {
    id: "analyzing",
    label: { en: "AI analysis", es: "Análisis con IA" },
  },
  {
    id: "generating",
    label: { en: "Generating report", es: "Generando reporte" },
  },
] as const;

/** Display metadata for each scored category. */
export const SCORE_CATEGORIES: ReadonlyArray<{
  id: ScoreCategoryId;
  label: Record<Locale, string>;
}> = [
  {
    id: "formatting",
    label: { en: "Formatting", es: "Formato" },
  },
  {
    id: "grammar",
    label: { en: "Grammar", es: "Gramática" },
  },
  {
    id: "atsKeywords",
    label: { en: "ATS keywords", es: "Palabras clave ATS" },
  },
] as const;
