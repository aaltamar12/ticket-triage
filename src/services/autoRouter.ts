export type TicketCategory =
  | "billing"
  | "technical"
  | "account"
  | "feature_request"
  | "general";

export type TicketPriority = "urgent" | "high" | "medium" | "low";

export interface RoutingDecision {
  queue: string;
  assigneeGroup: string;
  slaHours: number;
  escalate: boolean;
}

const ROUTING_TABLE: Record<TicketCategory, Record<TicketPriority, RoutingDecision>> = {
  billing: {
    urgent: { queue: "billing-urgent", assigneeGroup: "billing-senior", slaHours: 1, escalate: true },
    high: { queue: "billing", assigneeGroup: "billing", slaHours: 4, escalate: false },
    medium: { queue: "billing", assigneeGroup: "billing", slaHours: 24, escalate: false },
    low: { queue: "billing-low", assigneeGroup: "billing", slaHours: 72, escalate: false },
  },
  technical: {
    urgent: { queue: "tech-urgent", assigneeGroup: "engineering-oncall", slaHours: 2, escalate: true },
    high: { queue: "tech", assigneeGroup: "engineering", slaHours: 8, escalate: false },
    medium: { queue: "tech", assigneeGroup: "engineering", slaHours: 48, escalate: false },
    low: { queue: "tech-low", assigneeGroup: "engineering", slaHours: 96, escalate: false },
  },
  account: {
    urgent: { queue: "account-urgent", assigneeGroup: "account-senior", slaHours: 2, escalate: true },
    high: { queue: "account", assigneeGroup: "account", slaHours: 8, escalate: false },
    medium: { queue: "account", assigneeGroup: "account", slaHours: 24, escalate: false },
    low: { queue: "account-low", assigneeGroup: "account", slaHours: 72, escalate: false },
  },
  feature_request: {
    urgent: { queue: "product", assigneeGroup: "product", slaHours: 24, escalate: false },
    high: { queue: "product", assigneeGroup: "product", slaHours: 72, escalate: false },
    medium: { queue: "product-backlog", assigneeGroup: "product", slaHours: 168, escalate: false },
    low: { queue: "product-backlog", assigneeGroup: "product", slaHours: 336, escalate: false },
  },
  general: {
    urgent: { queue: "general-urgent", assigneeGroup: "support-senior", slaHours: 4, escalate: false },
    high: { queue: "general", assigneeGroup: "support", slaHours: 12, escalate: false },
    medium: { queue: "general", assigneeGroup: "support", slaHours: 48, escalate: false },
    low: { queue: "general-low", assigneeGroup: "support", slaHours: 120, escalate: false },
  },
};

export function routeTicket(category: TicketCategory, priority: TicketPriority): RoutingDecision {
  const row = ROUTING_TABLE[category];
  if (!row) throw new Error(`Unknown category: ${category}`);
  const decision = row[priority];
  if (!decision) throw new Error(`Unknown priority: ${priority}`);
  return decision;
}

export async function dispatchToWebhook(
  ticketId: string,
  decision: RoutingDecision
): Promise<void> {
  const webhookUrl = process.env.ROUTING_WEBHOOK_URL;
  if (!webhookUrl) return;

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketId, ...decision, routedAt: new Date().toISOString() }),
  });
}
