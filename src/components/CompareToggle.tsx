"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FileSpreadsheet, MessageCircle, Phone } from "lucide-react";
import { track } from "@/lib/analytics";
import { AUTO_FLIP_MS, questions, type PlaceKind } from "@/lib/compare";

const icons: Record<PlaceKind, typeof BookOpen> = { diary: BookOpen, sheet: FileSpreadsheet, chat: MessageCircle, call: Phone };
const tilt = ["-rotate-2", "rotate-1", "-rotate-1"];

export default function CompareToggle() {
  const [view, setView] = useState<"sheets" | "system">("sheets");
  const [qid, setQid] = useState(questions[0].id);
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const q = questions.find((x) => x.id === qid)!;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Once, while on screen: show the mess for a moment, then flip to the clean version. */
  useEffect(() => {
    if (touched || reduced || !visible || view !== "sheets") return;
    const t = setTimeout(() => setView("system"), AUTO_FLIP_MS);
    return () => clearTimeout(t);
  }, [touched, reduced, visible, view]);

  const choose = (next: "sheets" | "system") => {
    setTouched(true);
    setView(next);
    track("compare_view", { view: next });
  };
  const ask = (id: string) => {
    setTouched(true);
    setQid(id);
    track("compare_question", { id });
  };

  return (
    <div ref={root} className="rounded-3xl border border-line bg-card p-5 shadow-lift sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Compare" className="inline-flex rounded-full border border-line bg-surface p-1">
          {([["sheets", "Diaries and sheets"], ["system", "One system"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`compare-tab-${id}`}
              aria-selected={view === id}
              aria-controls="compare-panel"
              onClick={() => choose(id)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-300 motion-reduce:transition-none ${
                view === id ? "bg-brand-600 text-white shadow-soft" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a question">
          {questions.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={qid === x.id}
              onClick={() => ask(x.id)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none ${
                qid === x.id ? "border-brand-500 bg-brand-50 text-link" : "border-line bg-card text-ink hover:border-brand-300 hover:text-link"
              }`}
            >
              {x.chip}
            </button>
          ))}
        </div>
      </div>

      <div id="compare-panel" role="tabpanel" aria-labelledby={`compare-tab-${view}`} className="mt-8 grid gap-8 lg:grid-cols-5 lg:items-center">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-link">The question</p>
          <h3 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{q.question}</h3>
          <div className="mt-6 flex items-baseline gap-3" aria-live="polite">
            <span className="font-display text-6xl font-semibold tabular-nums text-ink">{view === "sheets" ? q.places.length : 1}</span>
            <span className="text-muted">{view === "sheets" ? "places to look" : "place to look"}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {view === "sheets" ? q.chore : "One report that everyone sees, always up to date."}
          </p>
        </div>

        <div className="lg:col-span-3">
          <div key={`${view}-${qid}`} style={{ animation: reduced ? undefined : "step-in 0.45s ease-out" }}>
            {view === "sheets" ? (
              <ul className="grid gap-4 sm:grid-cols-3" aria-label="Where the answer lives today">
                {q.places.map((p, i) => {
                  const Icon = icons[p.kind];
                  return (
                    <li
                      key={p.label}
                      style={{ "--i": i } as CSSProperties}
                      className={`flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft sm:min-h-[8.5rem] sm:flex-col sm:items-stretch sm:justify-between sm:gap-0 ${tilt[i % 3]}`}
                    >
                      <Icon size={22} aria-hidden="true" className="shrink-0 text-muted" />
                      <p className="text-sm font-medium leading-snug text-ink sm:mt-4">{p.label}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-brand-200 bg-card shadow-lift">
                <div className="flex items-center justify-between gap-3 border-b border-line bg-brand-50 px-5 py-3">
                  <p className="text-sm font-semibold text-ink">{q.answer.title}</p>
                  <span className="pill">Illustrative data</span>
                </div>
                <dl className="divide-y divide-line px-5">
                  {q.answer.rows.map((r) => (
                    <div key={r.left} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 text-sm sm:text-base">
                      <dt className="font-medium text-ink">{r.left}</dt>
                      <dd className={r.flag ? "font-medium text-amber-700 dark:text-amber-300" : "text-muted"}>{r.right}</dd>
                    </div>
                  ))}
                </dl>
                <p className="border-t border-line bg-surface px-5 py-3 text-xs leading-relaxed text-muted sm:text-sm">{q.answer.footnote}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm">
        <p className="text-muted">Sample figures, made up for illustration.</p>
        <Link href="/resources/guides/spreadsheet-or-erp" data-track="compare_guide" className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
          Spreadsheet or ERP? Read the honest guide <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
