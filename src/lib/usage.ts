"use client";

import { FREE_EVALUATION_LIMIT, USAGE_STORAGE_KEY } from "@/lib/constants";

/**
 * Lightweight client-side usage tracking for the MVP free-tier limit.
 *
 * Backed by localStorage. This is intentionally simple and easily bypassed;
 * it exists to gate the UI before payments/auth land. Server-side enforcement
 * (IP/account based) can be layered in later behind the same API surface.
 */

export const getEvaluationsUsed = (): number => {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(USAGE_STORAGE_KEY);
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const hasFreeEvaluationRemaining = (): boolean =>
  getEvaluationsUsed() < FREE_EVALUATION_LIMIT;

export const incrementEvaluationsUsed = (): number => {
  if (typeof window === "undefined") return 0;
  const next = getEvaluationsUsed() + 1;
  window.localStorage.setItem(USAGE_STORAGE_KEY, String(next));
  return next;
};

export const resetEvaluationsUsed = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USAGE_STORAGE_KEY);
};
