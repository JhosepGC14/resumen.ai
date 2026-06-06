import "server-only";
import OpenAI from "openai";
import { serverEnv } from "@/lib/env";

/**
 * Lazily-instantiated OpenAI client. Kept server-only so the API key is never
 * bundled for the browser. Use `getOpenAI()` inside Route Handlers / Server
 * Actions that perform the resume analysis.
 */
let client: OpenAI | null = null;

export const getOpenAI = (): OpenAI => {
  if (!client) {
    client = new OpenAI({ apiKey: serverEnv.openaiApiKey });
  }
  return client;
};

export const OPENAI_MODEL = serverEnv.openaiModel;
