export const EXAMPLES = [
  {
    input: { subject: "Can't login, account locked", body: "I've been trying to login for 2 hours. It says my account is locked. This is urgent, I have a board meeting in 30 minutes." },
    output: { category: "account", priority: "urgent", sentiment: "angry", confidence: 0.97, requiresHumanReview: true },
  },
  {
    input: { subject: "Feature request: dark mode", body: "Would love a dark mode option! My eyes hurt after long work sessions." },
    output: { category: "feature_request", priority: "low", sentiment: "positive", confidence: 0.95, requiresHumanReview: false },
  },
  {
    input: { subject: "Invoice #INV-2025-001 incorrect", body: "We were charged twice for December. Please issue a refund for $299." },
    output: { category: "billing", priority: "high", sentiment: "negative", confidence: 0.98, requiresHumanReview: true },
  },
];

export function buildFewShotPrompt(): string {
  return EXAMPLES.map((ex) =>
    `Input: Subject="${ex.input.subject}" Body="${ex.input.body.slice(0, 100)}"\nOutput: ${JSON.stringify(ex.output)}`
  ).join("\n\n");
}
