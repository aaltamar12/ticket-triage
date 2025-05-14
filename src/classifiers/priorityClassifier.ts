import { OpenAI } from "openai";
const client = new OpenAI();
export type Priority = "critical" | "high" | "medium" | "low";
interface Classification { priority: Priority; confidence: number; reasoning: string }
export async function classifyPriority(ticketTitle: string, ticketBody: string): Promise<Classification> {
  const { choices } = await client.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: "Classify the support ticket priority. Return JSON: {priority: 'critical'|'high'|'medium'|'low', confidence: 0-1, reasoning: string}" },
      { role: "user", content: `Title: ${ticketTitle}\n\n${ticketBody}` },
    ],
    temperature: 0.2,
  });
  return JSON.parse(choices[0].message.content!) as Classification;
}
