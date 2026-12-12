/**
 * Logic and content for the home-page Module Explorer.
 *
 * Module facts (intro, document, flow, related) come from lib/modules.ts. The only new text here is
 * HANDOFFS: one plain sentence per pair of connected modules, saying what passes between them.
 * Each restates standard ERPNext behaviour. Keep it that way: describe what ERPNext does, nothing more.
 */
import type { Module } from "@/lib/modules";

export type Neighbor = { slug: string; text: string };

export type ExplorerModule = {
  slug: string;
  name: string;
  icon: string;
  group: Module["group"];
  short: string;
  covers: string[]; // titles only, first three
  doc: Module["doc"];
  flow: Module["flow"];
  neighbors: Neighbor[];
};

/** Keys are the two slugs, sorted alphabetically and joined with "|". */
export const HANDOFFS: Record<string, string> = {
  "accounting|assets": "Asset purchases and depreciation are recorded in the books.",
  "accounting|buying": "Purchase invoices and supplier payments are booked in accounts.",
  "accounting|hr": "Payroll and expense claims are booked in accounts.",
  "accounting|pos": "Counter sales are booked in accounts as they happen.",
  "accounting|projects": "Time and costs on a project can be billed and tracked in accounts.",
  "accounting|selling": "Sales invoices and customer payments are booked in accounts.",
  "assets|manufacturing": "Machines used in production are tracked as assets, with their service dates.",
  "buying|stock": "A purchase order becomes a receipt that adds to stock.",
  "crm|selling": "A lead can become a customer and a quotation without retyping.",
  "crm|support": "The same customer record serves both sales and support.",
  "hr|projects": "Timesheets connect your people to the projects they work on.",
  "manufacturing|quality": "Items can be inspected during production.",
  "manufacturing|selling": "Sales orders can drive what you plan to make.",
  "manufacturing|stock": "Raw materials come out of stock and finished goods go back in.",
  "pos|stock": "Counter sales reduce stock.",
  "quality|stock": "Incoming and outgoing items can be inspected.",
  "selling|stock": "A sales order becomes a delivery that reduces stock.",
  "selling|support": "Support tickets are tied to the customer you sell to.",
  "selling|website": "Online orders arrive as sales orders.",
  "stock|website": "The online shop shows items from the same stock records.",
};

export const pairKey = (a: string, b: string) => [a, b].sort().join("|");

/** Every pair of connected modules, from the `related` lists in either direction. */
export function edgesOf(mods: Pick<Module, "slug" | "related">[]): [string, string][] {
  const known = new Set(mods.map((m) => m.slug));
  const seen = new Set<string>();
  const out: [string, string][] = [];
  for (const m of mods) {
    for (const r of m.related) {
      if (!known.has(r) || r === m.slug) continue;
      const key = pairKey(m.slug, r);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push([m.slug, r]);
    }
  }
  return out;
}

/** Only what the explorer needs, so the home page stays light. Safe to call on the server. */
export function toExplorerData(mods: Module[]): ExplorerModule[] {
  const edges = edgesOf(mods);
  return mods.map((m) => {
    const neighbors: Neighbor[] = [];
    for (const [a, b] of edges) {
      const other = a === m.slug ? b : b === m.slug ? a : null;
      if (!other) continue;
      const name = mods.find((x) => x.slug === other)?.name ?? other;
      neighbors.push({ slug: other, text: HANDOFFS[pairKey(a, b)] ?? `Shares its records with ${name}.` });
    }
    return {
      slug: m.slug,
      name: m.name,
      icon: m.icon,
      group: m.group,
      short: m.short,
      covers: m.covers.slice(0, 3).map((c) => c.title),
      doc: m.doc,
      flow: m.flow,
      neighbors,
    };
  });
}

/** `#stock` -> "stock", but only for a module that exists. Anything else -> null. */
export function parseHash(hash: string, slugs: string[]): string | null {
  const h = hash.replace(/^#/, "");
  return slugs.includes(h) ? h : null;
}

/** The next step of a flow, looping back to the start. */
export const nextStep = (i: number, length: number) => (length <= 0 ? 0 : (i + 1) % length);

/** Where neighbours sit around the centre, as percentages of the map box. */
export function ringPositions(n: number): { x: number; y: number }[] {
  // Two neighbours sit left and right, which reads better in a narrow box than top and bottom.
  const start = n === 2 ? 180 : -90;
  return Array.from({ length: n }, (_, i) => {
    const a = ((start + (i * 360) / Math.max(n, 1)) * Math.PI) / 180;
    return { x: +(50 + 36 * Math.cos(a)).toFixed(2), y: +(50 + 34 * Math.sin(a)).toFixed(2) };
  });
}

/** Moves along the rail with the arrow keys, Home and End. Returns null for other keys. */
export function railTarget(key: string, index: number, length: number): number | null {
  switch (key) {
    case "ArrowDown":
    case "ArrowRight":
      return (index + 1) % length;
    case "ArrowUp":
    case "ArrowLeft":
      return (index - 1 + length) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return null;
  }
}

/** After this many different modules, a quiet pointer to the one-minute guide appears. */
export const NUDGE_AFTER = 3;
export const AUTOPLAY_MS = 2600;
