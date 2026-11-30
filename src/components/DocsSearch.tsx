"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

type Entry = { t: string; p: string; h: string; c: string; g: number };
const label: Record<string, string> = { erpnext: "ERPNext docs", hr: "Frappe HR docs", website: "ERPNext website" };

export default function DocsSearch() {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<Entry[] | null>(null);

  const load = () => {
    if (index) return;
    fetch("/docs-index.json").then((r) => r.json()).then(setIndex).catch(() => setIndex([]));
  };

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length || !index) return [];
    return index
      .map((e) => {
        const t = e.t.toLowerCase();
        const hay = `${t} ${e.c.toLowerCase()}`;
        if (!words.every((w) => hay.includes(w))) return null;
        return { e, score: words.reduce((s, w) => s + (t.includes(w) ? 3 : 1), 0) + (e.g ? 0.5 : 0) };
      })
      .filter((x): x is { e: Entry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.e);
  }, [q, index]);

  return (
    <div>
      <label htmlFor="docs-search" className="sr-only">Search all documentation pages</label>
      <div className="relative">
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input id="docs-search" type="search" value={q} onFocus={load} onChange={(e) => { load(); setQ(e.target.value); }} placeholder="Search all 1,000+ pages, for example: sales invoice, leave policy, GST" className="field pl-11" autoComplete="off" />
      </div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">
        {q.trim() ? (index ? `${results.length}${results.length === 30 ? "+" : ""} results` : "Loading the index…") : "Searches page and section titles across all three libraries."}
      </p>
      {results.length > 0 && (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
          {results.map((r) => (
            <li key={r.h}>
              <Link href={r.h} className="block px-4 py-3 transition-colors hover:bg-surface">
                <span className="font-semibold text-ink">{r.t}</span>
                <span className="ml-2 text-xs text-muted">{label[r.p]}</span>
                {r.c && <span className="mt-0.5 block truncate text-xs text-muted">{r.c}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
