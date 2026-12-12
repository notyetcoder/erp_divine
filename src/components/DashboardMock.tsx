"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Pause, Play } from "lucide-react";

/* ---------- sample data (made up, shown as illustrative) ---------- */

const stages = ["Draft", "Submitted", "In production", "Dispatched"];
const tabs = ["Selling", "Stock", "Manufacturing", "Accounts"] as const;
type Tab = (typeof tabs)[number];

type Order = { id: string; who: string; stage: number };
const startOrders: Order[] = [
  { id: "SO-0042", who: "Sample customer A", stage: 2 },
  { id: "SO-0041", who: "Sample customer B", stage: 3 },
  { id: "SO-0040", who: "Sample customer C", stage: 1 },
];

const week = [
  { d: "Mon", v: 42 },
  { d: "Tue", v: 58 },
  { d: "Wed", v: 50 },
  { d: "Thu", v: 74 },
  { d: "Fri", v: 66 },
  { d: "Sat", v: 38 },
];

const stock = [
  { name: "Cotton fabric", qty: 120, reorder: 200 },
  { name: "Zipper 6 inch", qty: 1150, reorder: 1000 },
  { name: "Poly bags", qty: 800, reorder: 1500 },
];

const production = [
  { name: "Style A, stitching", pct: 60 },
  { name: "Style B, finishing", pct: 85 },
  { name: "Style C, cutting", pct: 30 },
];

const accounts = [
  { label: "Receivable", value: "₹4.2 L", note: "3 invoices due" },
  { label: "Payable", value: "₹2.7 L", note: "2 bills this week" },
  { label: "Cash in bank", value: "₹9.1 L", note: "Sample balance" },
];

const stageTone = ["bg-surface text-muted ring-line", "bg-brand-50 text-brand-700 ring-brand-200", "bg-brand-50 text-brand-700 ring-brand-200", "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-800"];

/* ---------- small helpers ---------- */

/** Counts up to `value` once on mount and whenever it changes. Jumps straight there if motion is reduced. */
function useCountUp(value: number, ms = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setShown(Math.round(a + (value - a) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  const n = useCountUp(value);
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2.5" title={hint}>
      <dt className="text-[11px] text-muted sm:text-xs">{label}</dt>
      <dd className="text-xl font-semibold tabular-nums text-ink sm:text-2xl">{n}</dd>
    </div>
  );
}

/* ---------- the dashboard ---------- */

export default function DashboardMock() {
  const [tab, setTab] = useState<Tab>("Selling");
  const [orders, setOrders] = useState<Order[]>(startOrders);
  const [picked, setPicked] = useState<number | null>(3); // highlighted bar
  const [playing, setPlaying] = useState(true);
  const [pulse, setPulse] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // A calm auto-tour: every few seconds one order moves forward, until the visitor takes over.
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setOrders((prev) => {
        const i = prev.findIndex((o) => o.stage < 3);
        if (i === -1) return startOrders; // loop
        setPulse(prev[i].id);
        return prev.map((o, j) => (j === i ? { ...o, stage: o.stage + 1 } : o));
      });
    }, 3200);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(null), 900);
    return () => clearTimeout(t);
  }, [pulse]);

  const advance = (id: string) => {
    setPlaying(false); // the visitor is driving now
    setPulse(id);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, stage: Math.min(3, o.stage + 1) } : o)));
  };

  const lead = orders.reduce((m, o) => (o.stage > m.stage ? o : m), orders[0]);
  const open = 21 + orders.filter((o) => o.stage < 3).length; // 24 at the start
  const inProd = 7 + orders.filter((o) => o.stage === 2).length; // 8 at the start
  const low = stock.filter((s) => s.qty < s.reorder).length;
  const maxWeek = Math.max(...week.map((w) => w.v));

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const keys: Record<string, number> = {
      ArrowDown: (i + 1) % tabs.length, ArrowRight: (i + 1) % tabs.length,
      ArrowUp: (i - 1 + tabs.length) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length,
      Home: 0, End: tabs.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    setTab(tabs[keys[e.key]]);
    tabRefs.current[keys[e.key]]?.focus();
  };

  return (
    <figure
      className="overflow-hidden rounded-2xl border border-line bg-card shadow-lift"
      aria-label="An interactive sample dashboard for orders, stock, production and accounts. The numbers are illustrative."
      onPointerDown={() => setPlaying(false)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <p className="text-sm font-semibold text-ink">Sample screen <span className="hidden font-normal text-muted sm:inline">· try it</span></p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
            aria-label={playing ? "Pause the automatic demo" : "Play the automatic demo"}
            className="rounded-full p-1.5 text-muted transition-colors hover:text-link"
          >
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
          <span className="pill">Illustrative data</span>
        </div>
      </div>

      <div className="sm:flex">
        <div role="tablist" aria-label="Sample modules" aria-orientation="vertical"
          className="flex gap-1 overflow-x-auto border-b border-line bg-surface/60 p-2 sm:block sm:w-40 sm:shrink-0 sm:space-y-1 sm:overflow-visible sm:border-b-0 sm:border-r sm:p-3">
          {tabs.map((name, i) => (
            <button
              key={name}
              ref={(el) => { tabRefs.current[i] = el; }}
              role="tab"
              id={`dash-tab-${i}`}
              aria-selected={tab === name}
              aria-controls="dash-panel"
              tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-200 sm:w-full ${
                tab === name ? "bg-brand-100 text-link" : "text-muted hover:bg-card hover:text-ink"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id="dash-panel"
          aria-labelledby={`dash-tab-${tabs.indexOf(tab)}`}
          className="min-w-0 flex-1 p-4 sm:p-5"
        >
          <div key={tab} className="space-y-5" style={{ animation: "step-in 0.35s ease-out" }}>
            {tab === "Selling" && (
              <>
                <div>
                  <ol className="grid grid-cols-4 gap-2" aria-label={`Order workflow, showing ${lead.id}`}>
                    {stages.map((stage, i) => {
                      const done = i < lead.stage;
                      const current = i === lead.stage;
                      return (
                        <li key={stage} className="flow-step" style={{ "--i": i } as CSSProperties} aria-current={current ? "step" : undefined}>
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-500 ${
                            done ? "bg-brand-600 text-white" : current ? "border-2 border-brand-500 bg-card text-link" : "border border-line bg-surface text-muted"
                          }`}>
                            {done ? <Check size={14} aria-hidden="true" /> : i + 1}
                          </span>
                          <span className={`mt-1.5 block text-[11px] leading-tight sm:text-xs ${current ? "font-semibold text-ink" : "text-muted"}`}>{stage}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <p className="mt-2 text-[11px] text-muted sm:text-xs">Following {lead.id}. Move any order below and watch this update.</p>
                </div>

                <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                  <Stat label="Open orders" value={open} />
                  <Stat label="Below reorder" value={low + 4} hint="Sample figure" />
                  <Stat label="In production" value={inProd} />
                </dl>

                <div>
                  <p className="text-xs font-semibold text-ink">Orders this week <span className="font-normal text-muted">· tap a bar</span></p>
                  <svg viewBox="0 0 220 96" className="mt-2 w-full" role="group" aria-label="Orders per day">
                    {week.map((b, i) => {
                      const h = (b.v / maxWeek) * 56;
                      const active = picked === i;
                      return (
                        <g key={b.d} role="button" tabIndex={0} aria-label={`${b.d}: ${b.v} orders`} aria-pressed={active}
                          className="cursor-pointer outline-none [&:focus-visible>rect:first-child]:stroke-brand-600"
                          onClick={() => setPicked(i)} onMouseEnter={() => setPicked(i)} onFocus={() => setPicked(i)}
                          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPicked(i); } }}>
                          <rect x={i * 36 + 4} y={14} width={28} height={74} fill="transparent" strokeWidth={2} rx={6} />
                          <rect x={i * 36 + 8} y={78 - h} width={20} height={h} rx={4}
                            className="fill-brand-500 transition-[opacity,y,height] duration-300 motion-reduce:transition-none" opacity={active ? 1 : 0.5} />
                          <text x={i * 36 + 18} y={92} textAnchor="middle" fontSize="8" className={active ? "fill-ink font-semibold" : "fill-muted"}>{b.d}</text>
                          {active && (
                            <text x={i * 36 + 18} y={78 - h - 5} textAnchor="middle" fontSize="9" fontWeight="600" className="fill-ink">{b.v}</text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line text-xs sm:text-sm">
                  {orders.map((o) => (
                    <li key={o.id} className={`flex items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-700 ${pulse === o.id ? "bg-brand-50" : ""}`}>
                      <span className="min-w-0 truncate"><span className="font-medium text-ink">{o.id}</span> <span className="text-muted">{o.who}</span></span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${stageTone[o.stage]}`}>{stages[o.stage]}</span>
                        <button type="button" onClick={() => advance(o.id)} disabled={o.stage === 3}
                          aria-label={`Move ${o.id} to the next step`}
                          className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-brand-300 hover:text-link active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none">
                          Next <ArrowRight size={11} aria-hidden="true" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {tab === "Stock" && (
              <>
                <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                  <Stat label="Items tracked" value={stock.length} />
                  <Stat label="Below reorder" value={low} />
                  <Stat label="Requests to raise" value={low} />
                </dl>
                <ul className="space-y-3">
                  {stock.map((s) => {
                    const isLow = s.qty < s.reorder;
                    return (
                      <li key={s.name}>
                        <div className="mb-1 flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                          <span className="font-medium text-ink">{s.name}</span>
                          <span className={isLow ? "font-medium text-amber-700 dark:text-amber-300" : "text-muted"}>
                            {s.qty.toLocaleString("en-IN")} · {isLow ? "reorder" : "healthy"}
                          </span>
                        </div>
                        <div className="relative h-2 overflow-hidden rounded-full bg-brand-100" role="img" aria-label={`${s.name}: ${s.qty} in stock, reorder level ${s.reorder}`}>
                          <div className={`flow-bar h-full rounded-full ${isLow ? "bg-amber-400" : "bg-brand-500"}`} style={{ width: `${Math.min(100, (s.qty / (s.reorder * 2)) * 100)}%` }} />
                          <span className="absolute left-1/2 top-0 h-full w-0.5 bg-ink/40" />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-[11px] text-muted sm:text-xs">The line marks the reorder level. Items left of it are flagged.</p>
              </>
            )}

            {tab === "Manufacturing" && (
              <>
                <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                  <Stat label="Work orders" value={production.length} />
                  <Stat label="In production" value={inProd} />
                  <Stat label="On track" value={production.filter((p) => p.pct >= 50).length} />
                </dl>
                <ul className="space-y-3">
                  {production.map((p) => (
                    <li key={p.name}>
                      <div className="mb-1 flex justify-between text-xs sm:text-sm"><span className="font-medium text-ink">{p.name}</span><span className="tabular-nums text-muted">{p.pct}%</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-brand-100" role="img" aria-label={`${p.name}: ${p.pct}% complete`}>
                        <div className="flow-bar h-full rounded-full bg-brand-500" style={{ width: `${p.pct}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {tab === "Accounts" && (
              <dl className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                {accounts.map((a) => (
                  <div key={a.label} className="rounded-xl border border-line bg-surface px-3 py-3">
                    <dt className="text-[11px] text-muted sm:text-xs">{a.label}</dt>
                    <dd className="text-xl font-semibold text-ink sm:text-2xl">{a.value}</dd>
                    <p className="mt-0.5 text-[11px] text-muted">{a.note}</p>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs sm:text-sm">
            <span className="text-muted">Made-up data. Nothing is saved.</span>
            <Link href="/demo" data-track="hero_open_demo" className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
              Open the full sample workspace <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </figure>
  );
}
