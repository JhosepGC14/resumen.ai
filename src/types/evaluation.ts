/**
 * Shared domain types for resumen.ai.
 *
 * These types model the full lifecycle of a resume evaluation: the live
 * processing steps surfaced in the UI, the AI-generated scoring breakdown,
 * and the persisted record used to power shareable links.
 */

export type Locale = "en" | "es";

/** Billing plan stored on a user's profile. `pro` unlocks unlimited evaluations. */
export type UserPlan = "free" | "pro";

/** Ordered processing steps shown in the animated progress UI. */
export type EvaluationStep = "uploading" | "extracting" | "analyzing" | "generating";

/** Lifecycle status of an evaluation (extends the steps with terminal states). */
export type EvaluationStatus = EvaluationStep | "completed" | "failed";

/** Severity used to prioritize and color-code suggestions in the dashboard. */
export type SuggestionSeverity = "critical" | "warning" | "info";

/** The three scored dimensions of the report. */
export type ScoreCategoryId = "formatting" | "grammar" | "atsKeywords";

/** A single scored dimension with its own findings. */
export interface ScoreCategory {
  id: ScoreCategoryId;
  /** 0-100 score for this dimension. */
  score: number;
  /** Short human-readable summary of this dimension. */
  summary: string;
}

/**
 * A concrete, actionable fix rendered in the "Before & After" component.
 * `original` is the user's text and `suggestion` is the improved version.
 */
export interface Suggestion {
  id: string;
  category: ScoreCategoryId;
  severity: SuggestionSeverity;
  /** The user's original bullet/line (the "before"). */
  original: string;
  /** The improved rewrite (the "after"). */
  suggestion: string;
  /** Why the change helps (ATS, Harvard formatting, grammar, etc.). */
  explanation: string;
}

/** The complete AI-generated evaluation payload (stored as JSONB). */
export interface EvaluationResult {
  /** Overall ATS readiness score, 0-100. */
  overallScore: number;
  /** One-paragraph executive summary of the resume's standing. */
  summary: string;
  categories: ScoreCategory[];
  suggestions: Suggestion[];
  /** ATS keywords detected in the resume. */
  detectedKeywords: string[];
  /** High-value keywords that appear to be missing. */
  missingKeywords: string[];
  locale: Locale;
}

/** Response shape returned by POST /api/evaluate. */
export interface EvaluateApiResponse {
  result: EvaluationResult;
  /** Database id when persisted, else null (Supabase not configured). */
  id: string | null;
  /** Shareable slug when persisted, else null. */
  shareSlug: string | null;
}

/**
 * Persisted evaluation record. `userId` is nullable today (no auth in the MVP)
 * but is part of the schema so accounts can be attached later without a
 * migration of existing rows.
 */
export interface EvaluationRecord {
  id: string;
  /** Public, URL-safe slug used for shareable links. */
  shareSlug: string;
  fileName: string | null;
  locale: Locale;
  overallScore: number;
  result: EvaluationResult;
  status: EvaluationStatus;
  /** Reserved for future authentication; null for anonymous evaluations. */
  userId: string | null;
  createdAt: string;
}
