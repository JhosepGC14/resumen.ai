import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateResumeText } from "@/lib/analysis";
import { getCurrentUser } from "@/lib/auth";
import { persistEvaluation } from "@/lib/evaluations";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Cap the text we analyze to keep latency and token cost predictable. */
const MAX_TEXT_LENGTH = 20_000;

const requestSchema = z.object({
  text: z.string().min(40, "Resume text is too short to analyze."),
  locale: z.enum(["en", "es"]),
  fileName: z.string().max(255).optional(),
});

/**
 * POST /api/evaluate
 * Body: { text, locale, fileName? }
 * Analyzes the resume text, persists the result (when Supabase is configured),
 * and returns the evaluation plus an optional shareable slug.
 */
export const POST = async (request: Request) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const { text, locale, fileName } = parsed.data;

  try {
    const user = await getCurrentUser();
    const result = await evaluateResumeText(text.slice(0, MAX_TEXT_LENGTH), locale);
    const persisted = await persistEvaluation(result, fileName ?? null, user?.id ?? null);

    return NextResponse.json({
      result,
      id: persisted?.id ?? null,
      shareSlug: persisted?.shareSlug ?? null,
    });
  } catch (error) {
    console.error("[api/evaluate] failed:", error);
    return NextResponse.json(
      { error: "We couldn't analyze your resume. Please try again." },
      { status: 500 },
    );
  }
};
