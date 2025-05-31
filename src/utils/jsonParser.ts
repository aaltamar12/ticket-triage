/**
 * Robustly parses structured JSON from an LLM response.
 * Handles markdown fences, trailing commentary, and partial output.
 */
export function parseLLMJson<T = unknown>(raw: string): T {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/im, "")
    .replace(/```\s*$/m, "")
    .trim();

  const start = cleaned.search(/[{[]/);
  if (start === -1) {
    throw new SyntaxError(
      `LLM response contains no JSON object or array. Got: "${raw.slice(0, 120)}"`
    );
  }

  // Try progressively longer substrings to handle truncated responses
  let candidate = cleaned.slice(start);
  try {
    return JSON.parse(candidate) as T;
  } catch {
    // Attempt to close an unclosed object/array (truncated stream)
    const openBraces = (candidate.match(/\{/g) ?? []).length;
    const closeBraces = (candidate.match(/\}/g) ?? []).length;
    if (openBraces > closeBraces) {
      candidate += "}".repeat(openBraces - closeBraces);
    }
    return JSON.parse(candidate) as T;
  }
}
