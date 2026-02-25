/**
 * Convert HTML-ish content to plain text without DOM usage.
 * This is intentionally conservative and fast; if you need full HTML entity decoding,
 * replace with a vetted library in one place.
 */
export function stripHtmlToText(input: string): string {
  if (!input) return "";

  return (
    input
      // remove script/style blocks first
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      // replace <br> and <p> with newlines for readability
      .replace(/<\s*br\s*\/?>/gi, "\n")
      .replace(/<\/\s*p\s*>/gi, "\n")
      // strip all tags
      .replace(/<[^>]+>/g, "")
      // minimal entity handling (common ones)
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      // normalize whitespace
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

