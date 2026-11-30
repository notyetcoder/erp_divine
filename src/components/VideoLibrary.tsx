import { ExternalLink } from "lucide-react";
import VideoCards from "@/components/VideoCards";
import { Section } from "@/components/Bits";
import { library, schoolCourses, videoLibraryUrl } from "@/lib/videos";
import { links } from "@/lib/links";

export default function VideoLibrary() {
  const featured = library.filter((v) => v.id);
  const cats = Array.from(new Set(library.map((v) => v.category)));
  return (
    <>
      <Section title="Start here: Frappe School" lead="Frappe’s own learning platform. If you are starting from nothing, begin with a course.">
        <ul className="grid gap-5 md:grid-cols-2">
          {schoolCourses.map((c) => (
            <li key={c.href} className="card flex flex-col">
              <h3 className="font-display text-lg font-semibold text-ink">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.text}</p>
              <a href={c.href} target="_blank" rel="noopener noreferrer" data-track="school_course" className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-link hover:underline">
                Open on Frappe School <ExternalLink size={13} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {featured.length > 0 && (
        <Section title="Watch here" lead="Short official walkthroughs. A preview shows first, and the video loads only when you press play." alt>
          <VideoCards items={featured} />
        </Section>
      )}

      <Section title="Frappe’s official video library" lead="These videos were recorded for earlier versions of ERPNext. The ideas still apply, but some screens look different in the latest version.">
        <div className="space-y-10">
          {cats.map((c) => (
            <div key={c}>
              <h3 className="font-display text-xl font-semibold text-ink">{c}</h3>
              <div className="mt-4"><VideoCards items={library.filter((v) => v.category === c && !v.id)} /></div>
            </div>
          ))}
        </div>
        <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={videoLibraryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline">Open the full library on Frappe’s docs <ExternalLink size={13} aria-hidden="true" /></a>
          <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline">Frappe on YouTube <ExternalLink size={13} aria-hidden="true" /></a>
        </p>
      </Section>
    </>
  );
}
