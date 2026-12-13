"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { track } from "@/lib/analytics";
import { moduleHref } from "@/lib/util";
import {
  AUTOPLAY_MS, G, ancestors, descendants, docById, docs, edges, height, journeys, laneById, lanes, next, pathFor, place, prev,
  type Doc,
} from "@/lib/flow";

type Mode =
  | { kind: "node"; id: string }
  | { kind: "lane"; id: string }
  | { kind: "journey"; id: string; step: number };

/** Long names go on two lines, split at the space nearest the middle. */
function lines(label: string): string[] {
  if (label.length <= 15) return [label];
  const spaces = [...label.matchAll(/ /g)].map((m) => m.index!);
  const cut = spaces.reduce((best, i) => (Math.abs(i - label.length / 2) < Math.abs(best - label.length / 2) ? i : best), spaces[0]);
  return [label.slice(0, cut), label.slice(cut + 1)];
}

const pill = "inline-flex items-center rounded-full border border-line bg-card px-2.5 py-0.5 text-xs font-medium text-muted";
const chipBtn =
  "rounded-full border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-brand-300 hover:text-link motion-reduce:transition-none";

export default function FlowMap() {
  const [mode, setMode] = useState<Mode>({ kind: "node", id: "sales-order" });
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [mobileJourney, setMobileJourney] = useState(journeys[0].id);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const journey = mode.kind === "journey" ? journeys.find((j) => j.id === mode.id)! : null;
  const jLast = journey ? journey.steps.length - 1 : 0;

  /* Move through a journey on its own, once, while it is on screen */
  useEffect(() => {
    if (mode.kind !== "journey" || !playing || !visible || reduced) return;
    const t = setTimeout(() => {
      if (mode.step >= jLast) setPlaying(false);
      else setMode({ ...mode, step: mode.step + 1 });
    }, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [mode, playing, visible, reduced, jLast]);

  /* What is lit up, depending on what the visitor picked */
  const { litDocs, litEdges, focusId } = useMemo(() => {
    const ld = new Set<string>();
    const le = new Set<string>();
    let focus: string | null = null;
    if (mode.kind === "node") {
      focus = mode.id;
      ld.add(mode.id);
      ancestors(mode.id).forEach((x) => ld.add(x));
      descendants(mode.id).forEach((x) => ld.add(x));
      edges.forEach(([a, b]) => ld.has(a) && ld.has(b) && le.add(`${a}>${b}`));
    } else if (mode.kind === "lane") {
      docs.filter((x) => x.lane === mode.id).forEach((x) => ld.add(x.id));
      edges.forEach(([a, b]) => (ld.has(a) || ld.has(b)) && le.add(`${a}>${b}`));
      edges.forEach(([a, b]) => le.has(`${a}>${b}`) && (ld.add(a), ld.add(b)));
    } else {
      const ids = journey!.steps.map((s) => s.id);
      focus = ids[Math.min(mode.step, ids.length - 1)];
      ids.forEach((x) => ld.add(x));
      ids.slice(1).forEach((x, i) => le.add(`${ids[i]}>${x}`));
    }
    return { litDocs: ld, litEdges: le, focusId: focus };
  }, [mode, journey]);

  const pick = (id: string) => {
    track("flow_node", { id });
    setPlaying(false);
    setMode({ kind: "node", id });
  };
  const startJourney = (id: string) => {
    track("flow_journey", { id });
    setMode({ kind: "journey", id, step: 0 });
    setPlaying(!reduced);
  };
  const onKey = (e: KeyboardEvent<SVGGElement>, run: () => void) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      run();
    }
  };

  const focusDoc: Doc | undefined = focusId ? docById.get(focusId) : undefined;
  const mj = journeys.find((j) => j.id === mobileJourney)!;

  return (
    <div ref={root}>
      {/* Phones: a journey as a short list, because the full diagram is too wide to read */}
      <div className="md:hidden">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a journey">
          {journeys.map((j) => (
            <button key={j.id} type="button" aria-pressed={mobileJourney === j.id} onClick={() => setMobileJourney(j.id)}
              className={`${chipBtn} ${mobileJourney === j.id ? "!border-brand-500 !bg-brand-50 !text-link" : ""}`}>
              {j.title}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">{mj.blurb}</p>
        <ol className="mt-5 space-y-0">
          {mj.steps.map((s, i) => {
            const doc = docById.get(s.id)!;
            const lane = laneById.get(doc.lane)!;
            return (
              <li key={`${mj.id}-${s.id}`} className="relative flex gap-4 pb-6 last:pb-0">
                {i < mj.steps.length - 1 && <span aria-hidden="true" className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-line" />}
                <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{doc.label} <span className={`${pill} ml-1 align-middle`}>{lane.name}</span></p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.note}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-sm text-muted">Open this page on a larger screen to explore the full diagram.</p>
      </div>

      {/* Larger screens: the full interactive diagram */}
      <div className="hidden md:block">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Follow a journey">
          <span className="mr-1 text-sm font-semibold text-ink">Follow a journey</span>
          {journeys.map((j) => {
            const on = mode.kind === "journey" && mode.id === j.id;
            return (
              <button key={j.id} type="button" aria-pressed={on} onClick={() => startJourney(j.id)}
                className={`${chipBtn} ${on ? "!border-brand-500 !bg-brand-50 !text-link" : ""}`}>
                {j.title}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted">Or pick any document to see what comes before and after it.</p>

        <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-card p-3 shadow-lift">
          <svg viewBox={`0 0 ${G.width} ${height}`} className="h-auto w-full min-w-[860px]" role="group"
            aria-label="ERPNext document flow. Each box is a business document and each arrow shows what it leads to.">
            <defs>
              <marker id="fm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" className="fill-muted" />
              </marker>
              <marker id="fm-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" className="fill-brand-600" />
              </marker>
            </defs>

            {/* Lanes */}
            {lanes.map((l, i) => {
              const y = G.y0 + i * G.dy - 16;
              const on = mode.kind === "lane" && mode.id === l.id;
              return (
                <g key={l.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${l.name} lane. Show its documents.`}
                  className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-brand-600"
                  onClick={() => { track("flow_lane", { id: l.id }); setPlaying(false); setMode({ kind: "lane", id: l.id }); }}
                  onKeyDown={(e) => onKey(e, () => { setPlaying(false); setMode({ kind: "lane", id: l.id }); })}>
                  <rect x={4} y={y} width={G.width - 8} height={G.dy - 8} rx={14} strokeWidth={2}
                    className={`${on ? "fill-brand-50 stroke-brand-300" : i % 2 === 0 ? "fill-surface stroke-transparent" : "fill-transparent stroke-transparent"}`} />
                  <text x={18} y={y + (G.dy - 8) / 2 + 4} fontSize={13} fontWeight={600} className={on ? "fill-link" : "fill-muted"}>{l.name}</text>
                </g>
              );
            })}

            {/* Arrows */}
            {edges.map(([a, b]) => {
              const on = litEdges.has(`${a}>${b}`);
              return (
                <path key={`${a}>${b}`} d={pathFor(a, b)} fill="none" strokeLinecap="round"
                  strokeWidth={on ? 2.2 : 1.3}
                  opacity={on ? 1 : 0.14}
                  markerEnd={on ? "url(#fm-on)" : "url(#fm-a)"}
                  className={`transition-[opacity] duration-300 motion-reduce:transition-none ${on ? "stroke-brand-600" : "stroke-muted"} ${on && mode.kind === "journey" ? "flow-edge-flow" : ""}`} />
              );
            })}

            {/* Documents */}
            {docs.map((x) => {
              const { x: px, y: py } = place(x);
              const lit = litDocs.has(x.id);
              const isFocus = x.id === focusId;
              const ls = lines(x.label);
              return (
                <g key={x.id} role="button" tabIndex={0} aria-pressed={isFocus}
                  aria-label={`${x.label}, ${laneById.get(x.lane)!.name}. Show what comes before and after it.`}
                  className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-brand-600 [&:focus-visible>rect]:stroke-[3]"
                  opacity={lit ? 1 : 0.3}
                  onClick={() => pick(x.id)} onKeyDown={(e) => onKey(e, () => pick(x.id))}>
                  <rect x={px} y={py} width={G.w} height={G.h} rx={10} strokeWidth={1.5}
                    className={`transition-colors duration-300 motion-reduce:transition-none ${isFocus ? "fill-brand-600 stroke-brand-600" : lit ? "fill-card stroke-brand-300" : "fill-card stroke-line"}`} />
                  {ls.map((t, i) => (
                    <text key={t} x={px + G.w / 2} y={py + G.h / 2 + (ls.length === 1 ? 4 : i === 0 ? -3 : 10)} textAnchor="middle"
                      fontSize={ls.length === 1 ? 12.5 : 11.5} fontWeight={500} className={isFocus ? "fill-white" : "fill-ink"}>{t}</text>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        {/* What the visitor picked */}
        <div className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-live={mode.kind === "journey" && playing ? "off" : "polite"}>
          {mode.kind === "journey" && journey && focusDoc && (
            <div key={`${mode.id}-${mode.step}`} style={{ animation: reduced ? undefined : "step-in 0.35s ease-out" }}>
              <p className="text-xs font-semibold text-link">{journey.title} · step {mode.step + 1} of {journey.steps.length}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">
                {focusDoc.label} <span className={`${pill} ml-1 align-middle`}>{laneById.get(focusDoc.lane)!.name}</span>
              </h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-muted"><span className="font-semibold text-ink">{journey.steps[mode.step].note}</span> {focusDoc.text}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" className={chipBtn} disabled={mode.step === 0} onClick={() => { setPlaying(false); setMode({ ...mode, step: mode.step - 1 }); }}>
                  <ArrowLeft size={14} aria-hidden="true" className="mr-1 inline" /> Back
                </button>
                {mode.step < jLast ? (
                  <>
                    <button type="button" className={chipBtn} onClick={() => { setPlaying(false); setMode({ ...mode, step: mode.step + 1 }); }}>
                      Next <ArrowRight size={14} aria-hidden="true" className="ml-1 inline" />
                    </button>
                    {!reduced && (
                      <button type="button" className={chipBtn} aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>
                        {playing ? <Pause size={14} aria-hidden="true" className="mr-1 inline" /> : <Play size={14} aria-hidden="true" className="mr-1 inline" />}
                        {playing ? "Pause" : "Play"}
                      </button>
                    )}
                  </>
                ) : (
                  <button type="button" className={chipBtn} onClick={() => startJourney(journey.id)}>
                    <RotateCcw size={14} aria-hidden="true" className="mr-1 inline" /> Play again
                  </button>
                )}
                <button type="button" className="ml-auto text-sm font-semibold text-link hover:underline" onClick={() => pick(focusDoc.id)}>
                  Explore {focusDoc.label}
                </button>
              </div>
            </div>
          )}

          {mode.kind === "node" && focusDoc && (
            <div key={mode.id} style={{ animation: reduced ? undefined : "step-in 0.35s ease-out" }}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  {focusDoc.label} <span className={`${pill} ml-1 align-middle`}>{laneById.get(focusDoc.lane)!.name}</span>
                </h3>
                <Link href={moduleHref(laneById.get(focusDoc.lane)!.module)} data-track={`flow_open_${focusDoc.lane}`} className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
                  Open the {laneById.get(focusDoc.lane)!.name} module <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 max-w-2xl leading-relaxed text-muted">{focusDoc.text}</p>
              {prev(focusDoc.id).length + next(focusDoc.id).length === 0 ? (
                <p className="mt-4 text-sm text-muted">This one stands on its own. It is not part of the sale or purchase chain.</p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-muted">Comes from</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {prev(focusDoc.id).length === 0 && <span className="text-sm text-muted">Nothing. This is where the flow starts.</span>}
                      {prev(focusDoc.id).map((id) => <button key={id} type="button" className={chipBtn} onClick={() => pick(id)}>{docById.get(id)!.label}</button>)}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted">Leads to</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {next(focusDoc.id).length === 0 && <span className="text-sm text-muted">Nothing further in this chart.</span>}
                      {next(focusDoc.id).map((id) => <button key={id} type="button" className={chipBtn} onClick={() => pick(id)}>{docById.get(id)!.label}</button>)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {mode.kind === "lane" && (() => {
            const lane = laneById.get(mode.id)!;
            return (
              <div key={mode.id} style={{ animation: reduced ? undefined : "step-in 0.35s ease-out" }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">{lane.name}</h3>
                  <Link href={moduleHref(lane.module)} data-track={`flow_open_${lane.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
                    Open the {lane.name} module <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-muted">Documents</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {docs.filter((x) => x.lane === lane.id).map((x) => <button key={x.id} type="button" className={chipBtn} onClick={() => pick(x.id)}>{x.label}</button>)}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted">Set up once, then reused</p>
                    <p className="mt-2 text-sm text-muted">{lane.masters.length ? lane.masters.join(" · ") : "Nothing special. It uses the customer and item records from Selling."}</p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
