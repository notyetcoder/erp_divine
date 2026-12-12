/**
 * The ERPNext document flow: which business document leads to which.
 *
 * Redrawn from the standard ERPNext way of working. Every description restates what ERPNext
 * documents do, in plain words. Do not add steps ERPNext does not have.
 * Positions (row, slot) are presentation only: the row is the lane, the slot is the left-to-right place.
 */

export type LaneId =
  | "crm" | "selling" | "project" | "service" | "manufacturing" | "buying" | "stock" | "accounts" | "hr";

export type Lane = {
  id: LaneId;
  name: string;
  module: string; // slug of the matching module page
  masters: string[]; // things set up once, then reused by the documents
};

/** Top to bottom as drawn. */
export const lanes: Lane[] = [
  { id: "crm", name: "CRM", module: "crm", masters: ["Product bundle"] },
  { id: "selling", name: "Selling", module: "selling", masters: ["Customer", "Item and price", "Payment terms"] },
  { id: "project", name: "Project", module: "projects", masters: ["Task type", "Activity type and cost", "Users"] },
  { id: "service", name: "Service", module: "support", masters: [] },
  { id: "manufacturing", name: "Manufacturing", module: "manufacturing", masters: ["Item", "Bill of materials", "Operation", "Workstation"] },
  { id: "buying", name: "Buying", module: "buying", masters: ["Supplier", "Item"] },
  { id: "stock", name: "Stock", module: "stock", masters: ["Item", "Warehouse"] },
  { id: "accounts", name: "Accounts", module: "accounting", masters: ["Chart of accounts", "Cost centre"] },
  { id: "hr", name: "HR", module: "hr", masters: ["Employee", "Salary component", "Salary structure"] },
];

export type Doc = { id: string; label: string; lane: LaneId; row: number; slot: number; text: string };

const R = Object.fromEntries(lanes.map((l, i) => [l.id, i])) as Record<LaneId, number>;
const d = (id: string, label: string, lane: LaneId, slot: number, text: string): Doc => ({ id, label, lane, row: R[lane], slot, text });

export const docs: Doc[] = [
  d("lead", "Lead", "crm", 0, "A possible customer, before you know whether they are serious. You record who they are and where they came from."),
  d("opportunity", "Opportunity", "crm", 1, "A lead you have decided is worth pursuing, with what they might buy."),
  d("quotation", "Quotation", "selling", 1, "The price you offer a customer, valid until a date."),
  d("sales-order", "Sales Order", "selling", 2, "The customer’s confirmed order. Most of the steps after a sale start from here."),
  d("project", "Project", "project", 3, "A piece of work for a customer, split into tasks. It can be started from a sales order."),
  d("task", "Task", "project", 4, "One job within a project, with an owner and a due date."),
  d("timesheet", "Timesheet", "project", 5, "Hours worked, recorded against tasks. Billable hours can go onto an invoice."),
  d("issue", "Issue", "service", 2, "A support request from a customer."),
  d("maintenance-schedule", "Maintenance Schedule", "service", 3, "A plan for servicing what you sold, such as a visit every few months."),
  d("maintenance-visit", "Maintenance Visit", "service", 4, "A record of a service or repair visit to a customer."),
  d("warranty-claim", "Warranty Claim", "service", 5, "A customer’s claim on an item that is still under warranty."),
  d("production-plan", "Production Plan", "manufacturing", 2, "Works out what to make and which raw materials you need, often starting from sales orders."),
  d("work-order", "Work Order", "manufacturing", 3, "An instruction to make a quantity of an item, using its bill of materials."),
  d("job-card", "Job Card", "manufacturing", 4, "Tracks the work done at one workstation for a work order."),
  d("material-request", "Material Request", "buying", 0, "A request for items, raised by a person or by production, which can lead to buying them."),
  d("rfq", "Request for Quotation", "buying", 1, "Asks several suppliers for their prices on the same items."),
  d("supplier-quotation", "Supplier Quotation", "buying", 2, "A supplier’s price offer, so you can compare before you order."),
  d("purchase-order", "Purchase Order", "buying", 3, "The order you send to a supplier."),
  d("delivery-note", "Delivery Note", "stock", 2, "Records goods leaving your warehouse for a customer, and reduces stock."),
  d("purchase-receipt", "Purchase Receipt", "stock", 3, "Records goods arriving from a supplier, and adds them to stock."),
  d("stock-entry", "Stock Entry", "stock", 4, "Any other movement of stock: transfers between warehouses, materials issued to production, or finished goods received."),
  d("journal-entry", "Journal Entry", "accounts", 1, "A manual accounting entry for anything that has no document of its own."),
  d("sales-invoice", "Sales Invoice", "accounts", 2, "The bill to the customer. It can be made from an order or a delivery."),
  d("payment-entry", "Payment Entry", "accounts", 3, "Money received or paid, matched to the invoices it settles."),
  d("purchase-invoice", "Purchase Invoice", "accounts", 4, "The bill from a supplier, matched against what you ordered and received."),
  d("landed-cost", "Landed Cost Voucher", "accounts", 5, "Adds freight, duty and other costs to the value of the items you received."),
  d("payroll-entry", "Payroll Entry", "hr", 1, "Creates salary slips for your employees for a period, then books the cost in accounts."),
  d("expense-claim", "Expense Claim", "hr", 2, "An employee’s claim for money spent on work. It is approved, then paid back."),
];

/** [from, to]: the first document leads to the second. */
export const edges: [string, string][] = [
  ["lead", "opportunity"], ["opportunity", "quotation"], ["quotation", "sales-order"],
  ["sales-order", "project"], ["project", "task"], ["task", "timesheet"], ["timesheet", "sales-invoice"],
  ["sales-order", "maintenance-schedule"], ["maintenance-schedule", "maintenance-visit"], ["warranty-claim", "maintenance-visit"],
  ["sales-order", "production-plan"], ["production-plan", "work-order"], ["work-order", "job-card"], ["work-order", "stock-entry"],
  ["production-plan", "material-request"],
  ["sales-order", "material-request"], ["material-request", "rfq"], ["rfq", "supplier-quotation"], ["supplier-quotation", "purchase-order"],
  ["purchase-order", "purchase-receipt"], ["purchase-receipt", "purchase-invoice"], ["purchase-order", "purchase-invoice"],
  ["purchase-receipt", "landed-cost"], ["purchase-invoice", "payment-entry"],
  ["sales-order", "delivery-note"], ["delivery-note", "sales-invoice"], ["sales-order", "sales-invoice"], ["sales-invoice", "payment-entry"],
  ["payroll-entry", "journal-entry"], ["expense-claim", "journal-entry"],
];

export type Journey = { id: string; title: string; blurb: string; steps: { id: string; note: string }[] };

/** Each journey is a path through the flow. Consecutive steps must be connected by an edge. */
export const journeys: Journey[] = [
  {
    id: "sale", title: "Follow a sale", blurb: "From a possible customer to money in the bank.",
    steps: [
      { id: "lead", note: "A possible customer shows up." },
      { id: "opportunity", note: "You decide they are worth pursuing." },
      { id: "quotation", note: "You send them a price." },
      { id: "sales-order", note: "They say yes. The order is confirmed." },
      { id: "delivery-note", note: "Goods leave the warehouse and stock goes down." },
      { id: "sales-invoice", note: "You bill the customer." },
      { id: "payment-entry", note: "The money arrives and the invoice is settled." },
    ],
  },
  {
    id: "purchase", title: "Follow a purchase", blurb: "From needing something to paying the supplier.",
    steps: [
      { id: "material-request", note: "Someone says what is needed." },
      { id: "rfq", note: "You ask suppliers for prices." },
      { id: "supplier-quotation", note: "Their offers come back to compare." },
      { id: "purchase-order", note: "You order from the one you chose." },
      { id: "purchase-receipt", note: "The goods arrive and stock goes up." },
      { id: "purchase-invoice", note: "The supplier’s bill is recorded." },
      { id: "payment-entry", note: "You pay it, and the bill is settled." },
    ],
  },
  {
    id: "production", title: "Follow a production run", blurb: "From a sales order to finished goods.",
    steps: [
      { id: "sales-order", note: "A confirmed order says what is needed." },
      { id: "production-plan", note: "You plan what to make and what materials it needs." },
      { id: "work-order", note: "You instruct the shop floor to make it." },
      { id: "stock-entry", note: "Raw materials go out of stock and finished goods come in." },
    ],
  },
  {
    id: "project", title: "Bill a project", blurb: "From a project’s hours to payment.",
    steps: [
      { id: "project", note: "The work is set up as a project." },
      { id: "task", note: "It is split into tasks." },
      { id: "timesheet", note: "Hours are recorded against the tasks." },
      { id: "sales-invoice", note: "Billable hours are invoiced." },
      { id: "payment-entry", note: "The customer pays." },
    ],
  },
];

/* ---------------- pure helpers ---------------- */

export const docById = new Map(docs.map((x) => [x.id, x]));
export const laneById = new Map<string, Lane>(lanes.map((l) => [l.id, l]));

export const next = (id: string) => edges.filter(([a]) => a === id).map(([, b]) => b);
export const prev = (id: string) => edges.filter(([, b]) => b === id).map(([a]) => a);

function walk(start: string, step: (id: string) => string[]) {
  const seen = new Set<string>();
  const queue = [...step(start)];
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...step(id));
  }
  return seen;
}
/** Everything that has to happen before this document. */
export const ancestors = (id: string) => walk(id, prev);
/** Everything this document can lead to. */
export const descendants = (id: string) => walk(id, next);

export function hasCycle(): boolean {
  const state = new Map<string, 1 | 2>();
  const visit = (id: string): boolean => {
    if (state.get(id) === 1) return true;
    if (state.get(id) === 2) return false;
    state.set(id, 1);
    for (const n of next(id)) if (visit(n)) return true;
    state.set(id, 2);
    return false;
  };
  return docs.some((x) => visit(x.id));
}

/* ---------------- geometry (SVG units) ---------------- */

export const G = { w: 128, h: 40, x0: 128, dx: 150, y0: 36, dy: 80, width: 1020 };
export const height = G.y0 + (lanes.length - 1) * G.dy + G.h + 28;

export const place = (x: Doc) => ({ x: G.x0 + x.slot * G.dx, y: G.y0 + x.row * G.dy });

type Pt = [number, number];

/** Joins points with straight lines and softly rounded corners. */
function rounded(points: Pt[], r = 7): string {
  const pts = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  let out = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p0, p1, p2] = [pts[i - 1], pts[i], pts[i + 1]];
    const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const r1 = Math.min(r, d1 / 2, d2 / 2);
    const a: Pt = [p1[0] - ((p1[0] - p0[0]) / d1) * r1, p1[1] - ((p1[1] - p0[1]) / d1) * r1];
    const b: Pt = [p1[0] + ((p2[0] - p1[0]) / d2) * r1, p1[1] + ((p2[1] - p1[1]) / d2) * r1];
    out += ` L ${a[0]} ${a[1]} Q ${p1[0]} ${p1[1]} ${b[0]} ${b[1]}`;
  }
  const last = pts[pts.length - 1];
  return `${out} L ${last[0]} ${last[1]}`;
}

/** The x of the gap between slot k-1 and slot k. Long arrows run down these gaps, never behind a box. */
const gutterX = (k: number) => G.x0 + k * G.dx - (G.dx - G.w) / 2;

/**
 * Routes for every arrow. Neighbouring rows use one smooth curve. Arrows that skip a row drop out of the
 * source, run down a free gap between columns, and come into the target from above, so they never pass
 * behind an unrelated document. Computed once, in a fixed order, so the drawing is always the same.
 */
export const routes = (() => {
  const out = new Map<string, { d: string; points: Pt[] | null }>();
  const load: number[] = Array(7).fill(0);
  for (const [fromId, toId] of edges) {
    const a = docById.get(fromId)!;
    const b = docById.get(toId)!;
    const p = place(a);
    const q = place(b);
    const key = `${fromId}>${toId}`;
    if (a.row === b.row) {
      const right = q.x > p.x;
      const y = p.y + G.h / 2;
      out.set(key, { d: `M ${right ? p.x + G.w : p.x} ${y} L ${right ? q.x : q.x + G.w} ${y}`, points: null });
      continue;
    }
    const down = q.y > p.y;
    const sx = p.x + G.w / 2;
    const tx = q.x + G.w / 2;
    const sy = down ? p.y + G.h : p.y;
    const ty = down ? q.y : q.y + G.h;
    if (Math.abs(a.row - b.row) === 1) {
      const k = Math.max(24, Math.abs(ty - sy) * 0.45);
      out.set(key, { d: `M ${sx} ${sy} C ${sx} ${sy + (down ? k : -k)}, ${tx} ${ty + (down ? -k : k)}, ${tx} ${ty}`, points: null });
      continue;
    }
    // Pick the quietest gap nearest to the middle of the two boxes.
    let best = 1;
    let bestCost = Infinity;
    for (let k = 1; k <= 5; k++) {
      const cost = Math.abs(gutterX(k) - (sx + tx) / 2) + load[k] * 45;
      if (cost < bestCost) [best, bestCost] = [k, cost];
    }
    const n = load[best]++;
    const gx = gutterX(best) + ((n % 3) - 1) * 6;
    const lead = 12 + (n % 3) * 4;
    const dir = down ? 1 : -1;
    const pts: Pt[] = [[sx, sy], [sx, sy + dir * lead], [gx, sy + dir * lead], [gx, ty - dir * lead], [tx, ty - dir * lead], [tx, ty]];
    out.set(key, { d: rounded(pts), points: pts });
  }
  return out;
})();

export const pathFor = (from: string, to: string) => routes.get(`${from}>${to}`)!.d;

export const AUTOPLAY_MS = 2200;
