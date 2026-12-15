import { logoMark } from "@/lib/logoMark";
import { site } from "@/lib/site";

/** The mark on its own. The navy part lightens in dark mode so it stays readable. */
export function LogoMark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg viewBox={logoMark.viewBox} className={className} aria-hidden="true" focusable="false">
      <path d={logoMark.gold} className="fill-[#fabf2b]" />
      <path d={logoMark.navy} className={onDark ? "fill-[#cfe0ff]" : "fill-[#002a7a] dark:fill-[#8db1ff]"} />
    </svg>
  );
}

/** Mark plus name, with the tagline from the business card when there is room for it. */
export default function Logo({ tagline = false }: { tagline?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="h-9 w-auto shrink-0" />
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-display text-[1.05rem] font-semibold tracking-tight text-ink">{site.name}</span>
        {tagline && <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-muted">Streamline Your Business</span>}
      </span>
    </span>
  );
}
