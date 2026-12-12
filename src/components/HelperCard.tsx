"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, MessageCircle, X } from "lucide-react";
import { track } from "@/lib/analytics";
import { whatsappUrl } from "@/lib/site";
import { basics, messageFor, thinks, type Link as L, type Option } from "@/lib/helper";

type Step =
  | { kind: "menu" }
  | { kind: "basic"; id: string }
  | { kind: "ask"; id: string }
  | { kind: "result"; id: string; option: string };

const chip =
  "helper-fade inline-flex items-center rounded-full border px-3.5 py-1.5 text-left text-sm font-medium transition duration-200 active:scale-[0.97] motion-reduce:transition-none";

export default function HelperCard({ onClose }: { onClose: (reason: "dismissed" | "done") => void }) {
  const [step, setStep] = useState<Step>({ kind: "menu" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After the visitor moves to a new step, put keyboard and screen-reader focus on its heading.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") onClose("dismissed");
  };

  const basic = step.kind === "basic" ? basics.find((b) => b.id === step.id) : undefined;
  const think = step.kind === "ask" || step.kind === "result" ? thinks.find((t) => t.id === step.id) : undefined;
  const option: Option | undefined = step.kind === "result" ? think?.options.find((o) => o.id === step.option) : undefined;

  const topicId = basic?.id ?? think?.id ?? "";
  const optionId = option?.id ?? "";
  const message = messageFor(topicId, optionId) ?? "Hello Divine ERP Solutions, I would like to talk about my business process.";
  const contactHref = `/contact?help=${encodeURIComponent(topicId)}${optionId ? `&a=${encodeURIComponent(optionId)}` : ""}`;

  const showActions = !!basic || !!option;
  const extraLinks: L[] = basic?.links ?? option?.links ?? [];

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="helper-title"
      onKeyDown={onKeyDown}
      className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] z-50 sm:inset-x-auto sm:right-5 sm:w-[24.5rem] md:bottom-6 print:hidden"
    >
      <div className="helper-in max-h-[min(41rem,calc(100dvh-6.5rem))] overflow-y-auto rounded-3xl border border-line bg-card/95 p-5 shadow-lift backdrop-blur-xl sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          {step.kind === "menu" ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-link">Divine ERP Solutions</p>
          ) : (
            <button
              type="button"
              onClick={() => go(step.kind === "result" ? { kind: "ask", id: step.id } : { kind: "menu" })}
              className="-ml-1.5 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium text-muted transition-colors hover:text-link"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose("dismissed")}
            aria-label="Close"
            className="-mr-1.5 -mt-1 rounded-full p-1.5 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div aria-live="polite" key={`${step.kind}-${"id" in step ? step.id : ""}-${"option" in step ? step.option : ""}`}>
          {step.kind === "menu" && (
            <>
              <h2 id="helper-title" ref={headingRef} tabIndex={-1} className="mt-2 font-display text-[1.6rem] font-semibold leading-tight tracking-tight text-ink outline-none">
                How can I help you?
              </h2>
              <p className="mt-1 text-sm text-muted">Pick one. Two taps and you have an answer.</p>

              <p className="mt-4 text-xs font-semibold text-muted">Quick answers</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {basics.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    style={{ "--i": i + 2 } as CSSProperties}
                    onClick={() => {
                      track("helper_topic", { id: b.id });
                      go({ kind: "basic", id: b.id });
                    }}
                    className={`${chip} border-line bg-card text-ink hover:border-brand-300 hover:text-link`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              <p className="mt-4 text-xs font-semibold text-muted">Questions worth asking about your business</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {thinks.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    style={{ "--i": i + 7 } as CSSProperties}
                    onClick={() => {
                      track("helper_topic", { id: t.id });
                      go({ kind: "ask", id: t.id });
                    }}
                    className={`${chip} border-brand-200 bg-brand-50 text-link hover:border-brand-500`}
                  >
                    {t.chip}
                  </button>
                ))}
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                An automatic guide, not a live chat. A real person replies when you message us.
              </p>
            </>
          )}

          {basic && (
            <>
              <h2 id="helper-title" ref={headingRef} tabIndex={-1} className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight text-ink outline-none">
                {basic.label}
              </h2>
              <p className="helper-fade mt-3 text-[15px] leading-relaxed text-muted">{basic.answer}</p>
            </>
          )}

          {think && step.kind === "ask" && (
            <>
              <p className="mt-3 text-xs font-semibold text-link">A question worth asking</p>
              <h2 id="helper-title" ref={headingRef} tabIndex={-1} className="mt-1.5 font-display text-[1.4rem] font-semibold leading-snug tracking-tight text-ink outline-none">
                {think.question}
              </h2>
              <ul className="mt-4 space-y-2">
                {think.options.map((o, i) => (
                  <li key={o.id} className="helper-fade" style={{ "--i": i + 1 } as CSSProperties}>
                    <button
                      type="button"
                      onClick={() => {
                        track("helper_result", { id: think.id, answer: o.id });
                        go({ kind: "result", id: think.id, option: o.id });
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-left text-[15px] font-medium text-ink transition duration-200 hover:border-brand-300 hover:text-link active:scale-[0.98] motion-reduce:transition-none"
                    >
                      {o.label}
                      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {option && (
            <>
              <p className="mt-3 text-xs font-semibold text-muted">You said: {option.label}</p>
              <h2 id="helper-title" ref={headingRef} tabIndex={-1} className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-ink outline-none">
                {option.headline}
              </h2>
              <p className="helper-fade mt-3 text-[15px] leading-relaxed text-muted">{option.body}</p>
            </>
          )}

          {showActions && (
            <div className="helper-fade mt-5" style={{ "--i": 3 } as CSSProperties}>
              {extraLinks.length > 0 && (
                <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {extraLinks.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => onClose("done")} className="inline-flex items-center gap-1 font-semibold text-link hover:underline">
                        {l.label} <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href={whatsappUrl(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track={`helper_whatsapp_${topicId}`}
                  onClick={() => onClose("done")}
                  className="btn-primary whitespace-nowrap !px-3 !py-3 !text-sm sm:flex-1"
                >
                  <MessageCircle size={16} aria-hidden="true" className="mr-1.5 shrink-0" /> Talk on WhatsApp
                </a>
                <Link
                  href={contactHref}
                  data-track={`helper_message_${topicId}`}
                  onClick={() => onClose("done")}
                  className="btn-secondary whitespace-nowrap !px-3 !py-3 !text-sm sm:flex-1"
                >
                  Send a message
                </Link>
              </div>
              <p className="mt-3 text-[11px] text-muted">Nothing is sent until you choose one of these.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
