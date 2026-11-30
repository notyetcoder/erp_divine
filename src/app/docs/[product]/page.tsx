import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { Section } from "@/components/Bits";
import { docsHref, getProduct, leafCount, productInfo } from "@/lib/docs";

type Props = { params: { product: string } };

export function generateMetadata({ params }: Props): Metadata {
  const p = getProduct(params.product);
  return p ? { title: `${productInfo[p.id].short}: all pages`, description: productInfo[p.id].lead } : {};
}

export default function ProductDocsPage({ params }: Props) {
  const p = getProduct(params.product);
  if (!p) notFound();
  const info = productInfo[p.id];
  return (
    <>
      <PageHero title={info.short} lead={info.lead} crumbs={[{ label: "Home", href: "/" }, { label: "Docs", href: "/docs" }, { label: info.short }]}>
        <a href={p.root} target="_blank" rel="noopener noreferrer" data-track={`docs_official_${p.id}`} className="btn-secondary">
          Open the official documentation <ExternalLink size={15} aria-hidden="true" className="ml-2" />
        </a>
        <p className="mt-3 text-sm text-muted">{p.count} pages in {p.tree.length} sections. Opens in a new tab.</p>
      </PageHero>
      <Section title="Sections">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {p.tree.map((s) => (
            <li key={s.s}>
              <Link href={docsHref(p.id, [s.s])} className="card card-link flex h-full flex-col">
                <span className="font-display text-lg font-semibold text-ink">{s.t}</span>
                <span className="mt-1 text-xs font-semibold text-link">{leafCount(s)} {leafCount(s) === 1 ? "page" : "pages"}</span>
                {s.k && <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{s.k.slice(0, 4).map((x) => x.t).join(" · ")}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}
