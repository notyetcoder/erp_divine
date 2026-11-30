import { ExternalLink } from "lucide-react";
import VideoEmbed from "@/components/VideoEmbed";
import { videoPage, type Video } from "@/lib/videos";

/** Videos with a verified ID show a preview. The rest are cards that open Frappe’s own page. */
export default function VideoCards({ items }: { items: Video[] }) {
  const withId = items.filter((v) => v.id);
  const without = items.filter((v) => !v.id);
  return (
    <div className="space-y-6">
      {withId.length > 0 && (
        <ul className="grid gap-5 md:grid-cols-2">
          {withId.map((v) => (
            <li key={v.slug}>
              <VideoEmbed id={v.id as string} title={v.title} />
              <a href={videoPage(v.slug)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-link hover:underline">
                On Frappe’s docs <ExternalLink size={12} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {without.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {without.map((v) => (
            <li key={v.slug}>
              <a href={videoPage(v.slug)} target="_blank" rel="noopener noreferrer" data-track={`video_${v.slug}`} className="card card-link flex h-full items-start justify-between gap-3 !p-4">
                <span>
                  <span className="text-xs text-muted">{v.category}</span>
                  <span className="mt-0.5 block font-semibold leading-snug text-ink">{v.title}</span>
                </span>
                <ExternalLink size={14} aria-hidden="true" className="mt-1 shrink-0 text-muted" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
