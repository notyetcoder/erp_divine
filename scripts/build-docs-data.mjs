/**
 * Turns data/sitemap-tree.txt into the data the Docs library uses.
 *   node scripts/build-docs-data.mjs
 * Writes src/data/docs.json (the trees) and public/docs-index.json (the search index).
 * To refresh the library, replace data/sitemap-tree.txt and run this again.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const text = readFileSync(new URL("../data/sitemap-tree.txt", import.meta.url), "utf8");
const lines = text.split(/\r?\n/);

const slugify = (t) => t.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "page";

const PRODUCTS = [
  { id: "erpnext", match: /^ERPNext Documentation/, title: "ERPNext documentation", kind: "docs" },
  { id: "hr", match: /^Frappe HR Documentation/, title: "Frappe HR documentation", kind: "docs" },
  { id: "website", match: /^ERPNext Website:/, title: "ERPNext website: modules, industries and more", kind: "website" },
];

// split into the three blocks
const starts = [];
lines.forEach((l, i) => PRODUCTS.forEach((p) => p.match.test(l) && starts.push({ p, i })));
starts.sort((a, b) => a.i - b.i);

const out = [];
for (let n = 0; n < starts.length; n++) {
  const { p, i } = starts[n];
  const end = n + 1 < starts.length ? starts[n + 1].i : lines.length;
  const block = lines.slice(i, end);
  const declared = Number((block[0].match(/\((\d+) unique pages\)/) || [])[1] || 0);
  const root = (block[1] || "").trim();

  const rootNode = { t: p.title, s: "", k: [] };
  const stack = [{ depth: -1, node: rootNode }];

  for (const raw of block.slice(2)) {
    const m = raw.match(/^((?:│   |    )*)(?:├── |└── )(.*)$/);
    if (!m) continue;
    const depth = m[1].length / 4;
    const body = m[2];
    const [titlePart, urlPart] = body.split("  →  ");
    const title = titlePart.trim();
    const url = urlPart ? urlPart.trim() : undefined;
    const node = { t: title, s: "", ...(url ? { u: url } : {}), k: [] };
    while (stack[stack.length - 1].depth >= depth) stack.pop();
    const parent = stack[stack.length - 1].node;
    // unique slug among siblings
    let s = slugify(title), base = s, c = 2;
    while (parent.k.some((x) => x.s === s)) s = `${base}-${c++}`;
    node.s = s;
    parent.k.push(node);
    stack.push({ depth, node });
  }

  const walk = (nodes, f, trail = []) => nodes.forEach((x) => { f(x, trail); walk(x.k, f, [...trail, x]); });
  const urls = new Set();
  walk(rootNode.k, (x) => x.u && urls.add(x.u));
  const prune = (nodes) => nodes.forEach((x) => { if (!x.k.length) delete x.k; else prune(x.k); });
  prune(rootNode.k);

  out.push({ id: p.id, title: p.title, kind: p.kind, root, declared, count: urls.size, tree: rootNode.k });
}

mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
writeFileSync(new URL("../src/data/docs.json", import.meta.url), JSON.stringify({ products: out }));

// search index: one entry per page and per section, with its path on our site
const index = [];
for (const p of out) {
  const walk = (nodes, trail) => nodes.forEach((x) => {
    const path = [...trail, x.s];
    index.push({ t: x.t, p: p.id, h: `/docs/${p.id}/${path.join("/")}`, c: trail.length ? trail.join(" › ") : "" , g: x.k ? 1 : 0 });
    if (x.k) walk(x.k, path);
  });
  walk(p.tree, []);
}
// readable breadcrumb for the index (titles, not slugs)
const titleOf = (p, slugs) => { let nodes = p.tree, names = []; for (const s of slugs) { const f = nodes.find((x) => x.s === s); if (!f) break; names.push(f.t); nodes = f.k || []; } return names; };
for (const e of index) { const p = out.find((x) => x.id === e.p); const segs = e.h.split("/").slice(3); e.c = titleOf(p, segs.slice(0, -1)).join(" › "); }
writeFileSync(new URL("../public/docs-index.json", import.meta.url), JSON.stringify(index));

// sidebar trees: loaded once by the browser and cached, so pages stay light
mkdirSync(new URL("../public/docs-tree/", import.meta.url), { recursive: true });
const heads = { erpnext: "ERPNext docs", hr: "Frappe HR docs", website: "ERPNext website pages" };
for (const p of out) {
  const nav = (nodes, trail) => nodes.map((x) => {
    const path = [...trail, x.s];
    const n = { title: x.t, href: `/docs/${p.id}/${path.join("/")}` };
    if (x.k) n.children = nav(x.k, path);
    return n;
  });
  const tree = [{ title: "Docs library", href: "/docs" }, { title: heads[p.id] + ": overview", href: `/docs/${p.id}` }, ...nav(p.tree, [])];
  writeFileSync(new URL(`../public/docs-tree/${p.id}.json`, import.meta.url), JSON.stringify(tree));
}

for (const p of out) {
  let nodes = 0; const walk = (a) => a.forEach((x) => { nodes++; x.k && walk(x.k); }); walk(p.tree);
  console.log(`${p.id.padEnd(8)} unique pages: ${String(p.count).padStart(4)} (file says ${p.declared}) | tree entries: ${nodes} | top-level sections: ${p.tree.length}`);
}
console.log("search entries:", index.length);
