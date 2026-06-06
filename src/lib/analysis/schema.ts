import { z } from "zod";

/**
 * Runtime validation for the model's JSON output, plus the JSON Schema we send
 * to OpenAI structured outputs. `locale` is attached by us after parsing, so it
 * is intentionally absent from both the model schema and the parser below.
 */

export const scoreCategorySchema = z.object({
  id: z.enum(["formatting", "grammar", "atsKeywords"]),
  score: z.number(),
  summary: z.string(),
});

export const suggestionSchema = z.object({
  id: z.string(),
  category: z.enum(["formatting", "grammar", "atsKeywords"]),
  severity: z.enum(["critical", "warning", "info"]),
  original: z.string(),
  suggestion: z.string(),
  explanation: z.string(),
});

export const analysisSchema = z.object({
  overallScore: z.number(),
  summary: z.string(),
  categories: z.array(scoreCategorySchema),
  suggestions: z.array(suggestionSchema),
  detectedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
});

/** The model output (everything except the locale we attach ourselves). */
export type AnalysisPayload = z.infer<typeof analysisSchema>;

/**
 * JSON Schema for OpenAI structured outputs. Numeric bounds are omitted (the
 * structured-output subset is strict about supported keywords); scores are
 * clamped in code instead.
 */
export const RESULT_JSON_SCHEMA = {
  name: "resume_evaluation",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "overallScore",
      "summary",
      "categories",
      "suggestions",
      "detectedKeywords",
      "missingKeywords",
    ],
    properties: {
      overallScore: { type: "integer" },
      summary: { type: "string" },
      categories: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "score", "summary"],
          properties: {
            id: { type: "string", enum: ["formatting", "grammar", "atsKeywords"] },
            score: { type: "integer" },
            summary: { type: "string" },
          },
        },
      },
      suggestions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "category", "severity", "original", "suggestion", "explanation"],
          properties: {
            id: { type: "string" },
            category: {
              type: "string",
              enum: ["formatting", "grammar", "atsKeywords"],
            },
            severity: {
              type: "string",
              enum: ["critical", "warning", "info"],
            },
            original: { type: "string" },
            suggestion: { type: "string" },
            explanation: { type: "string" },
          },
        },
      },
      detectedKeywords: { type: "array", items: { type: "string" } },
      missingKeywords: { type: "array", items: { type: "string" } },
    },
  },
} as const;
