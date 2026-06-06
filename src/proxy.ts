import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 Proxy (formerly Middleware). Keeps the Supabase session fresh on
 * navigation so Server Components and Route Handlers see an up-to-date user.
 */
export const proxy = (request: NextRequest) => updateSession(request);

export const config = {
  matcher: [
    /*
     * Run on all paths except static assets and image/file extensions so the
     * session cookie is refreshed across the app.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mjs)$).*)",
  ],
};
