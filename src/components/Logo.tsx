import { logoMark } from "@/lib/logoMark";
import { site } from "@/lib/site";

/** The mark on its own: navy on a light page, white on a dark one (or always white when onDark). */
export function LogoMark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg
      viewBox={logoMark.viewBox}
      className={`${className} ${onDark ? "text-white" : "text-navy dark:text-white"}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={logoMark.d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** Mark plus name, with the tagline from the business card when there is room for it. */
export default function Logo({ tagline = false }: { tagline?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="h-9 w-9 shrink-0" />
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-display text-[1.05rem] font-semibold tracking-tight text-ink">{site.name}</span>
        {tagline && <span className="mt-0.5 block whitespace-nowrap text-[11px] font-medium tracking-wide text-muted">Less Manual Work. More Business.</span>}
      </span>
    </span>
  );
}
