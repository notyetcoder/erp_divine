/** Rules for the “Which modules do you need?” guide. Plain data, easy to edit. */

export const businessTypes = [
  { id: "make", label: "We make things", modules: ["manufacturing", "stock", "buying", "selling"] },
  { id: "trade", label: "We buy and sell goods", modules: ["selling", "buying", "stock", "accounting"] },
  { id: "services", label: "We provide services or projects", modules: ["projects", "accounting", "crm"] },
  { id: "retail", label: "We run shops", modules: ["pos", "stock", "selling", "accounting"] },
  { id: "online", label: "We sell online", modules: ["website", "selling", "stock", "accounting"] },
];

export const pains = [
  { id: "stock", label: "Stock is hard to track", modules: ["stock", "buying"] },
  { id: "orders", label: "Orders and dues are in diaries or sheets", modules: ["selling", "accounting"] },
  { id: "production", label: "Production jobs slip behind", modules: ["manufacturing", "stock"] },
  { id: "people", label: "Attendance, leave and salary take too long", modules: ["hr"] },
  { id: "leads", label: "Leads and follow-ups get forgotten", modules: ["crm"] },
  { id: "support", label: "Customer questions are not tracked", modules: ["support"] },
  { id: "tax", label: "GST and tax paperwork is a burden", modules: ["accounting"] },
  { id: "online", label: "Online orders are entered twice", modules: ["website", "selling", "stock"] },
  { id: "machines", label: "Machines and equipment are not looked after", modules: ["assets", "quality"] },
];

export const sizes = ["Just me", "2 to 10 people", "11 to 50 people", "More than 50 people"];

export const stages = [
  { id: "start", label: "Just starting, with few customers" },
  { id: "running", label: "Running, and work is getting hard to track" },
  { id: "multi", label: "Several parts, such as manufacturing, shops or online" },
];

export const stageAdvice: Record<string, { title: string; text: string }> = {
  start: {
    title: "A full system may be more than you need right now",
    text: "Spend your time on customers and steady sales. Keep simple, clear records, and write each thing only once. When the same numbers are written in more than one place, come back. These are the parts you might look at then.",
  },
  running: {
    title: "This is a good time to look at how your work flows",
    text: "You already have a business, and the work is getting hard to follow. A good first step is to talk through how an order moves, then start with the parts below.",
  },
  multi: {
    title: "Plan the parts together, then connect them",
    text: "With more than one part to the business, the aim is one set of numbers that agree everywhere. Start with the core below, and add the others in a sensible order.",
  },
};

export type Recommendation = { start: string[]; later: string[]; apps: string[]; india: boolean; note: { title: string; text: string } };

export function recommend(a: { type?: string; pains: string[]; size?: string; stage?: string }): Recommendation {
  const score: Record<string, number> = {};
  const add = (list: string[], w: number) => list.forEach((m) => (score[m] = (score[m] ?? 0) + w));
  add(businessTypes.find((b) => b.id === a.type)?.modules ?? [], 2);
  a.pains.forEach((p) => add(pains.find((x) => x.id === p)?.modules ?? [], 3));
  if (a.size === "Just me" && !a.pains.includes("people")) delete score.hr;
  const ranked = Object.entries(score).sort((x, y) => y[1] - x[1]).map(([m]) => m);
  const start = ranked.slice(0, 4);
  const later = ranked.slice(4, 8);
  const all = [...start, ...later];
  const apps = [all.includes("hr") && "frappe-hr", all.includes("crm") && "frappe-crm", all.includes("support") && "helpdesk"].filter(Boolean) as string[];
  return { start, later, apps, india: a.pains.includes("tax"), note: stageAdvice[a.stage ?? "running"] };
}
