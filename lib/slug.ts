/** URL slug that keeps Arabic letters (works for both languages). */
export function makeSlug(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[ً-ٟـ]/g, "") // Arabic diacritics & tatweel
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}
