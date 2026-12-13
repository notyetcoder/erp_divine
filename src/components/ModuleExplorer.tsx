"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import ModuleIcon from "@/components/ModuleIcon";
import { StatusPill } from "@/components/ui";
import { track } from "@/lib/analytics";
import { moduleHref } from "@/lib/util";
import {
  AUTOPLAY_MS, NUDGE_AFTER, nextStep, parseHash, railTarget, ringPositions, type ExplorerModule,
} from "@/lib/explorer";

type Props = { modules: ExplorerModule[]; groups: string[]; initial?: string };

export default function ModuleExplorer({ modules, groups, initial = "selling" }: Props) {
  const slugs = useMemo(() => modules.map((m) => m.slug), [modules]);
  const ordered = useMemo(
    () => [...modules].sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group)),
    [modules, groups],
  );
  const bySlug = useMemo(() => new Map(modules.map((m) => [m.slug, m])), [modules]);

  const [slug, setSlug] = useState(slugs.includes(initial) ? initial : slugs[0]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [focusNb, setFocusNb] = useState<number | null>(null);
  const [picked, setPicked] = useState<string[]>([]); // modules the visitor chose themselves

  const root = useRef<HTMLElement>(null);
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});

  const m = bySlug.get(slug)!;
  const last = m.flow.length - 1;
  const cur = m.flow[Math.min(step, last)];
  const running = playing && visible && !reduced;

  /* Motion preference, and a deep link such as /#stock */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);
    if (reduce) setPlaying(false);
    const fromHash = parseHash(window.location.hash, slugs);
    if (fromHash) {
      setSlug(fromHash);
      requestAnimationFrame(() => root.current?.scrollIntoView({ block: "start" }));
    }
    const onHash = () => {
      const h = parseHash(window.location.hash, slugs);
      if (h) {
        setSlug(h);
        setStep(0);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [slugs]);

  /* Only animate while the explorer is on screen */
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* A calm auto-tour of the document's steps, until the visitor takes over */
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setStep((s) => nextStep(s, m.flow.length)), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [running, m.flow.length]);

  const stop = useCallback(() => setPlaying(false), []);

  const select = useCallback(
    (next: string, byUser = true) => {
      if (next === slug) return;
      setSlug(next);
      setStep(0);
      setFocusNb(null);
      window.history.replaceState(null, "", `#${next}`);
      if (byUser) {
        setPlaying(false);
        setPicked((p) => {
          if (!p.includes(next)) track("explorer_module", { slug: next });
          return p.includes(next) ? p : [...p, next];
        });
      }
    },
    [slug],
  );

  const onRailKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const t = railTarget(e.key, i, ordered.length);
    if (t === null) return;
    e.preventDefault();
    const target = ordered[t].slug;
    select(target);
    tabs.current[target]?.focus();
  };

  const positions = ringPositions(m.neighbors.length);
  const activeNb = m.neighbors[focusNb ?? 0];

  return (
    <section
      ref={root}
      id="explorer"
      aria-label="ERPNext module explorer"
      onPointerEnter={stop}
      onPointerDown={stop}
      onKeyDown={stop}
      className="overflow-hidden rounded-3xl border border-line bg-card shadow-lift lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]"
    >
      {/* Rail: all 13 modules, grouped */}
      <div className="border-b border-line bg-surface/70 lg:border-b-0 lg:border-r">
        <div
          role="tablist"
          aria-label="ERPNext modules"
          aria-orientation="vertical"
          className="flex snap-x gap-1.5 overflow-x-auto p-3 lg:block lg:space-y-0.5 lg:overflow-visible lg:p-4"
        >
          {ordered.map((mod, i) => {
            const first = i === 0 || ordered[i - 1].group !== mod.group;
            const on = mod.slug === slug;
            return (
              <div key={mod.slug} role="presentation" className="contents">
                {first && (
                  <span aria-hidden="true" className={`hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted lg:block ${i === 0 ? "" : "pt-4"}`}>
                    {mod.group}
                  </span>
                )}
                <button
                  ref={(el) => {
                    tabs.current[mod.slug] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`explorer-tab-${mod.slug}`}
                  aria-selected={on}
                  aria-controls="explorer-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(mod.slug)}
                  onKeyDown={(e) => onRailKey(e, i)}
                  className={`flex shrink-0 snap-start items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors duration-200 motion-reduce:transition-none lg:w-full lg:whitespace-normal ${
                    on ? "bg-brand-100 text-link" : "text-muted hover:bg-card hover:text-ink"
                  }`}
                >
                  <span className="shrink-0"><ModuleIcon name={mod.icon} size={16} /></span>
                  {mod.name}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage */}
      <div role="tabpanel" id="explorer-panel" aria-labelledby={`explorer-tab-${slug}`} className="min-w-0 p-5 sm:p-7">
        <div key={slug} style={{ animation: reduced ? undefined : "step-in 0.4s ease-out" }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-link">
                <ModuleIcon name={m.icon} size={24} />
              </span>
              <div>
                <p className="text-xs font-semibold text-muted">{m.group}</p>
                <h3 className="font-display text-3xl font-semibold tracking-tight text-ink">{m.name}</h3>
                <p className="mt-1 max-w-md text-muted">{m.short}</p>
              </div>
            </div>
            <Link href={moduleHref(m.slug)} data-track={`explorer_open_${m.slug}`} className="btn-quiet shrink-0">
              Open the full {m.name} page <ArrowRight size={14} aria-hidden="true" className="ml-1.5" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-5">
            {/* A sample document moving through its steps */}
            <div className="lg:col-span-3">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold text-ink">{m.doc.title}</p>
                  <div className="flex items-center gap-2">
                    <StatusPill tone={step >= last ? "ok" : "info"}>{cur.status}</StatusPill>
                    {!reduced && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        onClick={() => setPlaying((p) => !p)}
                        aria-pressed={playing}
                        aria-label={playing ? "Pause the automatic walkthrough" : "Play the automatic walkthrough"}
                        className="rounded-full p-1.5 text-muted transition-colors hover:text-link"
                      >
                        {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                      </button>
                    )}
                  </div>
                </div>

                <dl className="divide-y divide-line px-4 text-sm">
                  {m.doc.rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-medium text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>

                <ol className="mt-1 grid gap-1 border-t border-line p-3" style={{ gridTemplateColumns: `repeat(${m.flow.length}, minmax(0, 1fr))` }} aria-label="Steps">
                  {m.flow.map((f, i) => {
                    const done = i < step;
                    const on = i === step;
                    return (
                      <li key={f.status}>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(i);
                            setPlaying(false);
                          }}
                          aria-current={on ? "step" : undefined}
                          className={`w-full rounded-xl px-1.5 py-2 text-center transition-colors duration-300 motion-reduce:transition-none ${on ? "bg-brand-50" : "hover:bg-card"}`}
                        >
                          <span
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-500 motion-reduce:transition-none ${
                              done || on ? "bg-brand-600 text-white" : "border border-line bg-card text-muted"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${on ? "font-semibold text-ink" : "text-muted"}`}>{f.status}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <p className="border-t border-line bg-card px-4 py-3 text-sm leading-relaxed text-muted" aria-live={running ? "off" : "polite"}>
                  <span className="font-semibold text-ink">{cur.step}. </span>
                  {cur.note}
                </p>
              </div>
              <p className="mt-2 text-xs text-muted">Sample document with made-up details.</p>
            </div>

            {/* How this module connects to the others */}
            <div className="lg:col-span-2">
              <p className="text-sm font-semibold text-ink">Works with</p>
              <div className="relative mx-auto mt-2 aspect-[5/4] w-full max-w-md" role="group" aria-label={`Modules connected to ${m.name}`}>
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {positions.map((p, i) => (
                    <line
                      key={m.neighbors[i].slug}
                      x1={50} y1={50} x2={p.x} y2={p.y}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={i === (focusNb ?? 0) ? 2.5 : 1.5}
                      strokeLinecap="round"
                      className={`transition-[stroke] duration-300 motion-reduce:transition-none ${i === (focusNb ?? 0) ? "stroke-brand-500" : "stroke-line"}`}
                    />
                  ))}
                </svg>

                <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" aria-hidden="true">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-soft">
                    <ModuleIcon name={m.icon} size={24} />
                  </span>
                  <span className="rounded bg-card px-1 text-xs font-semibold text-ink">{m.name}</span>
                </div>

                {m.neighbors.map((n, i) => {
                  const nm = bySlug.get(n.slug);
                  if (!nm) return null;
                  const on = i === (focusNb ?? 0);
                  return (
                    <button
                      key={n.slug}
                      type="button"
                      onClick={() => select(n.slug)}
                      onMouseEnter={() => setFocusNb(i)}
                      onFocus={() => setFocusNb(i)}
                      aria-label={`${nm.name}. ${n.text} Show ${nm.name}.`}
                      style={{ left: `${positions[i].x}%`, top: `${positions[i].y}%`, "--i": i } as CSSProperties}
                      className="group absolute flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-xl p-1 text-center"
                    >
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full border bg-card transition duration-200 group-active:scale-95 motion-reduce:transition-none ${
                          on ? "border-brand-500 text-link shadow-soft" : "border-line text-muted group-hover:border-brand-300 group-hover:text-link"
                        }`}
                      >
                        <ModuleIcon name={nm.icon} size={18} />
                      </span>
                      <span className={`rounded bg-card px-1 text-[11px] font-medium leading-tight ${on ? "text-ink" : "text-muted"}`}>{nm.name.replace(/ and .*/, "")}</span>
                    </button>
                  );
                })}
              </div>

              {activeNb && (
                <p className="mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-muted" aria-live="polite">
                  <span className="font-semibold text-ink">{bySlug.get(activeNb.slug)?.name}: </span>
                  {activeNb.text}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4 text-sm">
            <p className="text-muted">
              <span className="font-semibold text-ink">Covers: </span>
              {m.covers.join(" · ")}
            </p>
            <Link href="/products/erpnext/flow" data-track="explorer_flow" className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
              See how the documents flow between modules <ArrowRight size={13} aria-hidden="true" />
            </Link>
            {picked.length >= NUDGE_AFTER && (
              <Link href="/resources/find-modules" data-track="explorer_guide" className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
                Not sure which you need? Take the one-minute guide <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
