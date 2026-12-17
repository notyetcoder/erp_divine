"use client";

import { useEffect, useState } from "react";

export type GuideItem = { id: string; label: string };

/**
 * A quiet guide down the left edge of wide screens: one dot per section, the current one filled.
 * Hover or focus a dot to read its name. Hidden on smaller screens, where there is no room for it.
 */
export default function HomeGuide({ items }: { items: GuideItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const fromBottom = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      // Past the first screen, and not once the footer has taken over
      setShown(window.scrollY > window.innerHeight * 0.6 && fromBottom > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [items]);

  return (
    <nav
      aria-label="Sections on this page"
      className={`fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 transition-opacity duration-500 min-[1400px]:block motion-reduce:transition-none ${shown ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <ul className="flex flex-col gap-1">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined} className="group relative flex h-7 w-7 items-center justify-center">
              <span className={`block rounded-full transition-all duration-300 motion-reduce:transition-none ${active === i.id ? "h-3 w-3 bg-brand-600" : "h-2 w-2 bg-line group-hover:bg-brand-300"}`} />
              <span className="pointer-events-none absolute left-9 whitespace-nowrap rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-medium text-ink opacity-0 shadow-soft transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                {i.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
