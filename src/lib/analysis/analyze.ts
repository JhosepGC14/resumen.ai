import "server-only";
import { getOpenAI, OPENAI_MODEL } from "@/lib/openai";
import type { EvaluationResult, Locale } from "@/types/evaluation";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import { analysisSchema, RESULT_JSON_SCHEMA } from "./schema";

const clampScore = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));

/**
 * Runs the real GPT-4o analysis using structured outputs, validates the JSON
 * with zod, normalizes scores, and attaches the locale.
 */
export const analyzeWithOpenAI = async (
  resumeText: string,
  locale: Locale,
): Promise<EvaluationResult> => {
  const openai = getOpenAI();

  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    temperature: 0.2,
    messages: [
      { role: "system", content: buildSystemPrompt(locale) },
      { role: "user", content: buildUserPrompt(resumeText) },
    ],
    response_format: {
      type: "json_schema",
      json_schema: RESULT_JSON_SCHEMA,
    },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned an empty response.");
  }

  const parsed = analysisSchema.parse(JSON.parse(content));

  return {
    ...parsed,
    overallScore: clampScore(parsed.overallScore),
    categories: parsed.categories.map((category) => ({
      ...category,
      score: clampScore(category.score),
    })),
    locale,
  };
};
