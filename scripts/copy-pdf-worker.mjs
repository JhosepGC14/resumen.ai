import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

/**
 * Copies the pdf.js web worker into /public so it can be served at
 * `/pdf.worker.min.mjs`. Keeping it in /public (instead of relying on
 * bundler asset resolution) makes PDF parsing work reliably, offline, and
 * with a worker version that always matches the installed pdfjs-dist.
 *
 * Runs on `postinstall` so the worker stays in sync with the dependency.
 */
const require = createRequire(import.meta.url);

try {
  const workerPath = require.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
  const destination = resolve(process.cwd(), "public", "pdf.worker.min.mjs");
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(workerPath, destination);
  console.log("[copy-pdf-worker] copied worker to public/pdf.worker.min.mjs");
} catch (error) {
  console.warn("[copy-pdf-worker] skipped:", error.message);
}
