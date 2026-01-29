import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const ClassificationSchema = z.object({
  category: z.enum(["billing", "technical", "feature_request", "account", "general"]),
  priority: z.enum(["urgent", "high", "medium", "low"]),
  sentiment: z.enum(["positive", "neutral", "negative", "angry"]),
  confidence: z.number().min(0).max(1),
  summary: z.string().max(100),
  suggestedTags: z.array(z.string()).max(5),
  requiresHumanReview: z.boolean(),
});

export type Classification = z.infer<typeof ClassificationSchema>;

const CATEGORIES = {
  billing: "Payment, invoices, subscriptions, refunds, pricing",
  technical: "Bugs, errors, performance issues, integrations not working",
  feature_request: "New functionality, improvements, suggestions",
  account: "Login, permissions, team management, settings",
  general: "General questions, onboarding, documentation",
};

export async function classifyTicket(subject: string, body: string): Promise<Classification> {
  const categoryDesc = Object.entries(CATEGORIES)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Classify support tickets. Respond with valid JSON matching this schema exactly.
Categories:\n${categoryDesc}`,
      },
      {
        role: "user",
        content: `Subject: ${subject}\n\nBody: ${body}`,
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 300,
    temperature: 0,
  });

  const raw = JSON.parse(response.choices[0].message.content ?? "{}");
  return ClassificationSchema.parse(raw);
}

export async function classifyBatch(tickets: Array<{ id: string; subject: string; body: string }>): Promise<Array<{ id: string; classification: Classification }>> {
  return Promise.all(
    tickets.map(async (t) => ({
      id: t.id,
      classification: await classifyTicket(t.subject, t.body),
    }))
  );
}
