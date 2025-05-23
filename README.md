# ticket-triage

AI capability: **Automated ticket classification and routing** using GPT-4o-mini with structured JSON output.
Classifies support tickets by category, priority, sentiment, and automatically routes them to the correct team queue.

## Models used
- `gpt-4o-mini` — cost-efficient classification with few-shot examples
- `gpt-4o` — escalation analysis for Urgent/High priority tickets

## How to run

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment variables

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | OpenAI API key |
| `CLASSIFIER_MODEL` | default: `gpt-4o-mini` |
| `ESCALATION_MODEL` | default: `gpt-4o` |
| `ROUTING_WEBHOOK_URL` | Optional webhook to push routed tickets |
