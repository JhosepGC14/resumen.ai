import type { EvaluationResult, EvaluationStatus, Locale, UserPlan } from "@/types/evaluation";

/**
 * Typed Supabase schema for resumen.ai.
 *
 * Hand-authored for the MVP; once the Supabase CLI is wired up this file can
 * be regenerated with `supabase gen types typescript`.
 */
export interface Database {
  public: {
    Tables: {
      evaluations: {
        Row: {
          id: string;
          share_slug: string;
          file_name: string | null;
          locale: Locale;
          overall_score: number;
          result: EvaluationResult;
          status: EvaluationStatus;
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          share_slug: string;
          file_name?: string | null;
          locale: Locale;
          overall_score: number;
          result: EvaluationResult;
          status?: EvaluationStatus;
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          share_slug?: string;
          file_name?: string | null;
          locale?: Locale;
          overall_score?: number;
          result?: EvaluationResult;
          status?: EvaluationStatus;
          user_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          stripe_customer_id: string | null;
          plan: UserPlan;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          stripe_customer_id?: string | null;
          plan?: UserPlan;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          stripe_customer_id?: string | null;
          plan?: UserPlan;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
