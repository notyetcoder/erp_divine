"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { businessTypes, pains, recommend, sizes, stages } from "@/lib/quiz";
import { modules } from "@/lib/modules";
import { apps } from "@/lib/apps";
import { moduleHref } from "@/lib/util";
import { site, whatsappUrl } from "@/lib/site";
import { track } from "@/lib/analytics";
import ModuleIcon from "@/components/ModuleIcon";

const steps = ["Your business", "What hurts", "Your team", "Where you are"];

function Choice({ type, name, checked, onChange, label }: { type: "radio" | "checkbox"; name: string; checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-base transition-colors duration-150 motion-reduce:transition-none ${checked ? "border-brand-500 bg-brand-50 text-ink" : "border-line bg-card text-muted hover:border-brand-300"}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-[#2B77CC]" />
      {label}
    </label>
  );
}

export default function ModuleQuiz() {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<string>();
  const [hurts, setHurts] = useState<string[]>([]);
  const [size, setSize] = useState<string>();
  const [stage, setStage] = useState<string>();
  const done = step >= steps.length;

  const canNext = [!!type, hurts.length > 0, !!size, !!stage][step] ?? false;
  const rec = done ? recommend({ type, pains: hurts, size, stage }) : null;
  const name = (slug: string) => modules.find((m) => m.slug === slug)?.name ?? slug;

  const message = rec
    ? [
        "Hello Divine ERP Solutions, here are my answers from your guide.",
        `Business: ${businessTypes.find((b) => b.id === type)?.label}`,
        `What hurts: ${hurts.map((h) => pains.find((p) => p.id === h)?.label).join("; ")}`,
        `Team: ${size}`,
        `Where I am: ${stages.find((s) => s.id === stage)?.label}`,
        `Suggested to start: ${rec.start.map(name).join(", ")}`,
      ].join("\n")
    : "";

  const reset = () => { setStep(0); setType(undefined); setHurts([]); setSize(undefined); setStage(undefined); };

  return (
    <div className="card !p-0 overflow-hidden">
      <div className="border-b border-line bg-surface px-5 py-4 sm:px-8">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold text-ink">{done ? "Your starting point" : `Step ${step + 1} of ${steps.length}: ${steps[step]}`}</span>
          {step > 0 && <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-muted hover:text-link"><RotateCcw size={14} aria-hidden="true" /> Start again</button>}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(step, steps.length)} aria-label="Progress">
          <div className="h-full rounded-full bg-brand-500 transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(Math.min(step, steps.length) / steps.length) * 100}%` }} />
        </div>
      </div>

      <div className="p-5 sm:p-8">
        {!done && (
          <fieldset>
            <legend className="font-display text-2xl font-semibold text-ink">
              {["What does your business mainly do?", "What hurts most today? Pick any that fit.", "How big is your team?", "Where are you today?"][step]}
            </legend>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {step === 0 && businessTypes.map((b) => <Choice key={b.id} type="radio" name="type" checked={type === b.id} onChange={() => setType(b.id)} label={b.label} />)}
              {step === 1 && pains.map((p) => <Choice key={p.id} type="checkbox" name="pain" checked={hurts.includes(p.id)} onChange={() => setHurts((h) => (h.includes(p.id) ? h.filter((x) => x !== p.id) : [...h, p.id]))} label={p.label} />)}
              {step === 2 && sizes.map((s) => <Choice key={s} type="radio" name="size" checked={size === s} onChange={() => setSize(s)} label={s} />)}
              {step === 3 && stages.map((s) => <Choice key={s.id} type="radio" name="stage" checked={stage === s.id} onChange={() => setStage(s.id)} label={s.label} />)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary !py-2.5"><ArrowLeft size={16} aria-hidden="true" className="mr-2" /> Back</button>}
              <button type="button" disabled={!canNext} onClick={() => { setStep(step + 1); if (step === steps.length - 1) track("quiz_done", { type: type ?? "" }); }} className="btn-primary !py-2.5 disabled:cursor-not-allowed disabled:opacity-40">
                {step === steps.length - 1 ? "See my starting point" : "Next"} <ArrowRight size={16} aria-hidden="true" className="ml-2" />
              </button>
            </div>
          </fieldset>
        )}

        {done && rec && (
          <div aria-live="polite">
            <h2 className="font-display text-2xl font-semibold text-ink">{rec.note.title}</h2>
            <p className="lead mt-3 max-w-2xl">{rec.note.text}</p>

            <h3 className="mt-8 font-display text-lg font-semibold text-ink">{stage === "start" ? "Look at these first, when you are ready" : "Start with these"}</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {rec.start.map((s) => { const m = modules.find((x) => x.slug === s); return m ? (
                <li key={s}><Link href={moduleHref(s)} className="card card-link flex items-center gap-3 !p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-link"><ModuleIcon name={m.icon} /></span><span><span className="block font-semibold text-ink">{m.name}</span><span className="block text-sm text-muted">{m.short}</span></span></Link></li>) : null; })}
            </ul>

            {rec.later.length > 0 && (<>
              <h3 className="mt-8 font-display text-lg font-semibold text-ink">Add later</h3>
              <p className="mt-2 flex flex-wrap gap-2">{rec.later.map((s) => (<Link key={s} href={moduleHref(s)} className="btn-quiet">{name(s)}</Link>))}</p>
            </>)}

            {(rec.apps.length > 0 || rec.india) && (<>
              <h3 className="mt-8 font-display text-lg font-semibold text-ink">Also worth a look</h3>
              <p className="mt-2 flex flex-wrap gap-2">
                {rec.apps.map((a) => (<Link key={a} href={`/products/${a}`} className="btn-quiet">{apps.find((x) => x.slug === a)?.name}</Link>))}
                {rec.india && <Link href="/products/erpnext/india" className="btn-quiet">India: GST and compliance</Link>}
              </p>
            </>)}

            <div className="mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <p className="font-semibold text-ink">Want to talk it through?</p>
              <p className="mt-1 text-sm text-muted">This is a guide, not advice. We confirm what you need after we talk. Your answers are not saved anywhere. You can send them to us if you like.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" data-track="quiz_whatsapp" className="btn-primary !py-2.5">Send my answers on WhatsApp</a>
                <a href={`mailto:${site.email}?subject=${encodeURIComponent("My answers from your guide")}&body=${encodeURIComponent(message)}`} data-track="quiz_email" className="btn-secondary !py-2.5">Send by email</a>
                <Link href="/contact" className="btn-quiet self-center">Use the contact form</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
