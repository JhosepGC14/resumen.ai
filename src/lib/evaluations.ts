import "server-only";
import { isSupabaseConfigured } from "@/lib/config";
import { generateShareSlug } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import type { EvaluationRecord, EvaluationResult } from "@/types/evaluation";

type EvaluationRow = Database["public"]["Tables"]["evaluations"]["Row"];

const toRecord = (row: EvaluationRow): EvaluationRecord => ({
  id: row.id,
  shareSlug: row.share_slug,
  fileName: row.file_name,
  locale: row.locale,
  overallScore: row.overall_score,
  result: row.result,
  status: row.status,
  userId: row.user_id,
  createdAt: row.created_at,
});

/**
 * Persists an evaluation and returns its id + share slug. Returns `null` when
 * Supabase isn't configured (the caller then surfaces the result inline instead
 * of via a shareable link). Retries once on the unlikely slug collision.
 */
export const persistEvaluation = async (
  result: EvaluationResult,
  fileName: string | null,
  userId: string | null = null,
): Promise<{ id: string; shareSlug: string } | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = createAdminClient();

  for (let attempt = 0; attempt < 3; attempt++) {
    const shareSlug = generateShareSlug();
    const { data, error } = await supabase
      .from("evaluations")
      .insert({
        share_slug: shareSlug,
        file_name: fileName,
        locale: result.locale,
        overall_score: result.overallScore,
        result,
        status: "completed",
        user_id: userId,
      })
      .select("id, share_slug")
      .single();

    if (!error && data) {
      return { id: data.id, shareSlug: data.share_slug };
    }

    // 23505 = unique_violation (slug collision); retry with a new slug.
    if (error?.code !== "23505") {
      throw new Error(error?.message ?? "Failed to persist evaluation.");
    }
  }

  throw new Error("Could not generate a unique share link. Please try again.");
};

/**
 * Fetches a persisted evaluation by its public share slug. Uses the admin
 * client (no cookies) so it works in cookie-less contexts like OpenGraph image
 * generation; reads are public anyway (RLS allows select).
 */
export const getEvaluationBySlug = async (slug: string): Promise<EvaluationRecord | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("evaluations")
    .select("*")
    .eq("share_slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return toRecord(data);
};

/**
 * Lists a user's own evaluations, newest first, for the account history page.
 * Returns an empty array when Supabase isn't configured.
 */
export const getEvaluationsForUser = async (userId: string): Promise<EvaluationRecord[]> => {
  if (!isSupabaseConfigured()) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("evaluations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(toRecord);
};
