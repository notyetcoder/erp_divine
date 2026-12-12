"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { ACTIVE_KEY, OPEN_EVENT, STORAGE_KEY, canOffer } from "@/lib/helper";

// The card is only downloaded at the moment it is about to appear.
const HelperCard = dynamic(() => import("@/components/HelperCard"), { ssr: false });

type Handled = "seen" | "dismissed" | "done";

/* Storage can be blocked (private mode, strict settings). Fall back to memory for this visit. */
let memory: string | null = null;
const read = (): Handled | null => {
  try {
    return (localStorage.getItem(STORAGE_KEY) as Handled | null) ?? memory as Handled | null;
  } catch {
    return memory as Handled | null;
  }
};
const write = (value: Handled) => {
  memory = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* memory fallback above */
  }
};

export default function HelpPopup() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const [mode, setMode] = useState<"auto" | "manual" | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  /* Watch for 30 seconds of real use, then wait for a calm moment. */
  useEffect(() => {
    if (read()) return;

    let active = 0;
    try {
      active = Number(sessionStorage.getItem(ACTIVE_KEY)) || 0;
    } catch {
      /* start from zero */
    }
    let lastInput = Date.now();
    const bump = () => {
      lastInput = Date.now();
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true, capture: true }));

    const id = window.setInterval(() => {
      const hidden = document.visibilityState !== "visible";
      if (!hidden) {
        active += 1000;
        if (active % 5000 === 0) {
          try {
            sessionStorage.setItem(ACTIVE_KEY, String(active));
          } catch {
            /* fine */
          }
        }
      }
      const el = document.activeElement as HTMLElement | null;
      const typing = !!el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable);
      if (
        canOffer({
          activeMs: active,
          sinceInputMs: Date.now() - lastInput,
          pathname: pathRef.current,
          typing,
          hidden,
          alreadyHandled: !!read(),
        })
      ) {
        window.clearInterval(id);
        write("seen"); // counts as shown, even if the tab is closed right away
        track("helper_shown");
        setMode("auto");
      }
    }, 1000);

    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, bump, { capture: true }));
    };
  }, []);

  /* "Help me choose" links elsewhere on the site can reopen it at any time. */
  useEffect(() => {
    const open = () => {
      track("helper_reopened");
      setMode("manual");
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  /* If the visitor answered in another tab, close the offer here too. */
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && modeRef.current === "auto" && (e.newValue === "dismissed" || e.newValue === "done")) {
        setMode(null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const close = useCallback((reason: "dismissed" | "done") => {
    write(reason);
    track(reason === "done" ? "helper_done" : "helper_dismissed");
    setMode(null);
  }, []);

  if (!mode) return null;
  return <HelperCard onClose={close} />;
}
