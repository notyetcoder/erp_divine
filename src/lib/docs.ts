import data from "@/data/docs.json";

export type DNode = { t: string; s: string; u?: string; k?: DNode[] };
export type DProduct = { id: string; title: string; kind: string; root: string; declared: number; count: number; tree: DNode[] };

export const products = (data as { products: DProduct[] }).products;
export const getProduct = (id: string) => products.find((p) => p.id === id);

export const productInfo: Record<string, { short: string; lead: string; button: string; heading: string }> = {
  erpnext: {
    short: "ERPNext documentation",
    lead: "The complete ERPNext user manual: setup, accounting, selling, buying, stock, manufacturing, CRM, projects, support, customization, integrations and more.",
    button: "Open the ERPNext docs",
    heading: "ERPNext docs",
  },
  hr: {
    short: "Frappe HR documentation",
    lead: "Everything about Frappe HR: attendance, shifts, leave, recruitment, performance, payroll and India payroll.",
    button: "Open the Frappe HR docs",
    heading: "Frappe HR docs",
  },
  website: {
    short: "ERPNext website pages",
    lead: "The modules, industries, pricing, releases and company pages from the ERPNext website, mapped in one place.",
    button: "Open the website pages",
    heading: "ERPNext website pages",
  },
};

export const docsHref = (id: string, slugs: string[] = []) => `/docs/${id}${slugs.length ? "/" + slugs.join("/") : ""}`;

export function findNode(p: DProduct, slugs: string[]) {
  let nodes = p.tree;
  const trail: DNode[] = [];
  let node: DNode | undefined;
  for (const s of slugs) {
    node = nodes.find((x) => x.s === s);
    if (!node) return null;
    trail.push(node);
    nodes = node.k ?? [];
  }
  return node ? { node, trail } : null;
}

export function allPaths(p: DProduct): string[][] {
  const out: string[][] = [];
  const walk = (nodes: DNode[], trail: string[]) =>
    nodes.forEach((x) => {
      const path = [...trail, x.s];
      out.push(path);
      if (x.k) walk(x.k, path);
    });
  walk(p.tree, []);
  return out;
}

export function leaves(nodes: DNode[], trail: string[] = []): { node: DNode; slugs: string[] }[] {
  return nodes.flatMap((x) => (x.k ? leaves(x.k, [...trail, x.s]) : [{ node: x, slugs: [...trail, x.s] }]));
}

export const leafCount = (n: DNode): number => (n.k ? n.k.reduce((s, x) => s + leafCount(x), 0) : 1);
