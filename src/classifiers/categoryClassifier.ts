import { OpenAI } from "openai";
const client = new OpenAI();
const CATEGORIES = ["billing", "auth", "performance", "data-export", "integration", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export async function classifyCategory(text: string): Promise<{ category: Category; tags: string[] }> {
  const { choices } = await client.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: `Classify into: ${CATEGORIES.join(", ")}. Return JSON: {category: string, tags: string[]}` },
      { role: "user", content: text },
    ],
    temperature: 0.1,
  });
  return JSON.parse(choices[0].message.content!) as { category: Category; tags: string[] };
}
