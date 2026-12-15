"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Content below the first screen fades up as it arrives. Content is always in the page's HTML and
 * fully visible without JavaScript; this only hides what is still off-screen after the page loads,
 * and not at all for visitors who prefer reduced motion.
 */
export default function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already in view
    node.style.opacity = "0";
    node.style.transform = "translateY(28px)";
    node.style.transition = "opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        node.style.opacity = "1";
        node.style.transform = "none";
        io.disconnect();
      },
      { threshold: 0.08 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={el} className={className}>
      {children}
    </div>
  );
}
