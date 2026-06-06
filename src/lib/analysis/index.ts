import "server-only";
import { isOpenAIConfigured } from "@/lib/config";
import type { EvaluationResult, Locale } from "@/types/evaluation";
import { analyzeWithOpenAI } from "./analyze";
import { mockAnalyzeResume } from "./mock";

/**
 * Evaluates resume text into a full EvaluationResult.
 *
 * Uses GPT-4o when configured; otherwise falls back to a local heuristic
 * analyzer so the product is fully usable with zero configuration. If the live
 * call fails, it degrades to the mock rather than failing the request.
 */
export const evaluateResumeText = async (
  resumeText: string,
  locale: Locale,
): Promise<EvaluationResult> => {
  if (!isOpenAIConfigured()) {
    return mockAnalyzeResume(resumeText, locale);
  }

  try {
    return await analyzeWithOpenAI(resumeText, locale);
  } catch (error) {
    console.error("[evaluate] OpenAI analysis failed, using fallback:", error);
    return mockAnalyzeResume(resumeText, locale);
  }
};

export { isOpenAIConfigured };
