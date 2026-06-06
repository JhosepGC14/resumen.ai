"use client";

import type { TextItem } from "pdfjs-dist/types/src/display/api";

/**
 * Client-side PDF text extraction.
 *
 * Runs entirely in the browser so the user's resume file never leaves their
 * device — only the extracted text is later sent for analysis. pdfjs-dist is
 * imported dynamically (not at module scope) because its entry touches
 * browser-only globals like `DOMMatrix`, which would crash SSR/prerender.
 *
 * The worker is served from /public (see scripts/copy-pdf-worker.mjs) so its
 * version always matches the installed pdfjs-dist and works offline.
 */
export interface PdfExtractionProgress {
  page: number;
  totalPages: number;
}

const isTextItem = (item: unknown): item is TextItem =>
  typeof item === "object" && item !== null && "str" in item;

/**
 * Extracts and normalizes all text from a PDF file.
 * @param file The PDF File from the upload zone.
 * @param onProgress Optional per-page progress callback (drives the UI bar).
 */
export const extractTextFromPdf = async (
  file: File,
  onProgress?: (progress: PdfExtractionProgress) => void,
): Promise<string> => {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const document = await loadingTask.promise;

  const totalPages = document.numPages;
  const pageTexts: string[] = [];

  for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
    const page = await document.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .filter(isTextItem)
      .map((item) => item.str)
      .join(" ");

    pageTexts.push(pageText);
    page.cleanup();
    onProgress?.({ page: pageNumber, totalPages });
  }

  await loadingTask.destroy();

  return pageTexts
    .join("\n\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};
