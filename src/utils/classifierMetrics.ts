export interface ClassificationEvent {
  ticketId: string;
  model: string;
  category: string;
  priority: string;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  timestamp: string;
}

const events: ClassificationEvent[] = [];

export function trackClassification(event: Omit<ClassificationEvent, "timestamp">): void {
  events.push({ ...event, timestamp: new Date().toISOString() });
  console.info(
    `[triage] ticket=${event.ticketId} cat=${event.category} pri=${event.priority} ` +
      `model=${event.model} tokens=${event.promptTokens + event.completionTokens} ` +
      `latency=${event.latencyMs}ms`
  );
}

export function getCategoryDistribution(): Record<string, number> {
  return events.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + 1;
    return acc;
  }, {});
}

export function getAverageLatencyByModel(): Record<string, number> {
  const grouped: Record<string, number[]> = {};
  for (const e of events) {
    if (!grouped[e.model]) grouped[e.model] = [];
    grouped[e.model].push(e.latencyMs);
  }
  return Object.fromEntries(
    Object.entries(grouped).map(([model, latencies]) => [
      model,
      Math.round(latencies.reduce((s, l) => s + l, 0) / latencies.length),
    ])
  );
}
