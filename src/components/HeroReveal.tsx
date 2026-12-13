"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Lets the product rise into place as the visitor scrolls: it starts a little smaller and lower,
 * and settles to full size once it is well inside the screen. Only a transform is animated, so
 * nothing on the page moves or reflows. Visitors who prefer reduced motion get it static.
 */
export default function HeroReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = node.getBoundingClientRect().top;
      // 0 while the top edge is near the bottom of the screen, 1 once it is a quarter of the way up
      const t = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));
      node.style.transform = `translate3d(0, ${((1 - t) * 28).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * t).toFixed(4)})`;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    node.style.transformOrigin = "top center";
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={el} className={`will-change-transform motion-reduce:transform-none ${className}`}>
      {children}
    </div>
  );
}
