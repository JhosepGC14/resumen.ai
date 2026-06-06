/**
 * Generates a short, URL-safe, unguessable slug for shareable links.
 * Uses the Web Crypto API (available in Node 18+ and Edge runtimes).
 */
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

export const generateShareSlug = (length = 10): string => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let slug = "";
  for (const byte of bytes) {
    slug += ALPHABET[byte % ALPHABET.length];
  }
  return slug;
};
