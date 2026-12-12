"use client";

import { OPEN_EVENT } from "@/lib/helper";

/** A small, permanent way to bring the helper back after it has been dismissed. */
export default function HelperLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={`text-left ${className}`}>
      Help me choose
    </button>
  );
}
