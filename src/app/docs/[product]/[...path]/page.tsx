import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import TrialCta from "@/components/TrialCta";
import { Section, Ticks } from "@/components/Bits";
import { allPaths, docsHref, findNode, getProduct, leafCount, leaves, productInfo, products } from "@/lib/docs";
import { ourPages } from "@/lib/docsMap";
import { getModule } from "@/lib/modules";
import { site, whatsappUrl } from "@/lib/site";

type Props = { params: { product: string; path: string[] } };
// Top-level sections are built ahead of time. Deeper pages are generated the first
// time someone opens them, then cached, so the deployment stays small and builds stay fast.
export const dynamicParams = true;

export function generateStaticParams() {
  return products.flatMap((p) => allPaths(p).filter((path) => path.length <= 1).map((path) => ({ product: p.id, path })));
}

function resolve(params: Props["params"]) {
  const p = getProduct(params.product);
  const f = p ? findNode(p, params.path) : null;
  return p && f ? { p, ...f } : null;
}

export function generateMetadata({ params }: Props): Metadata {
  const r = resolve(params);
  if (!r) return {};
  const parent = r.trail.length > 1 ? r.trail[r.trail.length - 2].t : productInfo[r.p.id].short;
  return {
    title: `${r.node.t}${r.trail.length > 1 ? ` (${parent})` : ""}: ${productInfo[r.p.id].short}`,
    description: `${r.node.t}, from ${parent} in the ${productInfo[r.p.id].short}. Our guide, where it fits, and a link to the official page.`.slice(0, 160),
    robots: site.docsIndexable || r.trail.length <= 1 ? undefined : { index: false, follow: true },
  };
}

export default function DocsNodePage({ params }: Props) {
  const r = resolve(params);
  if (!r) notFound();
  const { p, node, trail } = r;
  const info = productInfo[p.id];
  const isGroup = !!node.k?.length;
  const parentTrail = trail.slice(0, -1);
  const parent = parentTrail[parentTrail.length - 1];
  const siblings = parent ? parent.k ?? [] : p.tree;
  const our = ourPages(p.id, trail.map((t) => t.t), node.t, trail.map((t) => t.s));
  const mod = our.module ? getModule(our.module) : undefined;
  const version = node.t.match(/\bv\d+(\.\d+)?\+?/i)?.[0];

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Docs", href: "/docs" },
    { label: info.short, href: docsHref(p.id) },
    ...parentTrail.map((t, i) => ({ label: t.t, href: docsHref(p.id, trail.slice(0, i + 1).map((x) => x.s)) })),
    { label: node.t },
  ];

  // previous and next page inside the same top-level section
  const section = trail[0];
  const flat = leaves(section.k ?? [section], [section.s]);
  const pos = flat.findIndex((l) => l.slugs.join("/") === params.path.join("/"));
  const prev = pos > 0 ? flat[pos - 1] : undefined;
  const next = pos >= 0 && pos < flat.length - 1 ? flat[pos + 1] : undefined;

  return (
    <>
      <PageHero
        title={node.t}
        lead={isGroup ? `${leafCount(node)} pages in this section of the ${info.short}.` : `Part of ${parent ? parent.t : "the library"} in the ${info.short}.`}
        crumbs={crumbs}
      >
        {!isGroup && node.u && (
          <div>
            <a href={node.u} target="_blank" rel="noopener noreferrer" data-track={`docs_official_${p.id}`} className="btn-primary">
              Open the official page <ExternalLink size={15} aria-hidden="true" className="ml-2" />
            </a>
            <p className="mt-3 text-sm text-muted">Opens in a new tab. The official page is always the most current.</p>
          </div>
        )}
      </PageHero>

      {isGroup && (
        <Section title="In this section">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {node.k!.map((c) => (
              <li key={c.s}>
                <Link href={docsHref(p.id, [...params.path, c.s])} className="card card-link block !p-4">
                  <span className="font-semibold text-ink">{c.t}</span>
                  {c.k && <span className="mt-1 block text-xs font-semibold text-link">{leafCount(c)} pages</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section alt={isGroup}>
        <div className="grid gap-8 lg:grid-cols-12">
          {!isGroup && (
            <div className="lg:col-span-7">
              <h2 className="font-display text-xl font-semibold text-ink">Also in {parent ? parent.t : info.short}</h2>
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
                {siblings.slice(0, 40).map((s) => (
                  <li key={s.s}>
                    <Link href={docsHref(p.id, [...parentTrail.map((t) => t.s), s.s])} aria-current={s.s === node.s ? "page" : undefined} className={`block px-4 py-2.5 text-sm transition-colors hover:bg-surface ${s.s === node.s ? "bg-brand-50 font-semibold text-link" : "text-muted"}`}>
                      {s.t}
                    </Link>
                  </li>
                ))}
              </ul>
              {siblings.length > 40 && <p className="mt-3 text-sm text-muted">And {siblings.length - 40} more. Use the sidebar to see them all.</p>}
            </div>
          )}

          <aside className={isGroup ? "lg:col-span-12" : "lg:col-span-5"} aria-label="Our view">
            <div className="card">
              <h2 className="font-display text-xl font-semibold text-ink">Our view</h2>
              {version && <p className="mt-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-muted">This page mentions {version}. Check that it matches the ERPNext version you use.</p>}
              {mod ? (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-muted">This belongs to the <strong className="text-ink">{mod.name}</strong> area of ERPNext.</p>
                  <p className="mt-4 text-sm font-semibold text-ink">How we would help</p>
                  <div className="mt-2 text-sm"><Ticks items={mod.helps} /></div>
                </>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted">We can help you understand this, and set it up around your business.</p>
              )}
              {our.links.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {our.links.map((l) => (<li key={l.href}><Link href={l.href} className="btn-quiet">{l.label}</Link></li>))}
                </ul>
              )}
              <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">
                <a href={whatsappUrl(`Hello Divine ERP Solutions, I was reading “${node.t}” in your documentation library and would like to talk about it.`)} target="_blank" rel="noopener noreferrer" data-track="docs_ask_whatsapp" className="btn-secondary !py-2.5">Ask us about this</a>
                <Link href="/contact" data-track="docs_contact" className="btn-quiet self-center">Contact form</Link>
              </div>
              <div className="mt-5"><TrialCta variant="quiet" note={false} track="docs_trial" /></div>
              <p className="mt-4 text-xs text-muted">We have just started our business, and we agree the details with you first. The documentation belongs to Frappe, and we are not an official Frappe partner.</p>
            </div>
          </aside>
        </div>
      </Section>

      {(prev || next) && (
        <nav aria-label="Previous and next page" className="border-t border-line">
          <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-sm font-semibold">
            {prev ? <Link href={docsHref(p.id, prev.slugs)} className="inline-flex max-w-[45%] items-center gap-2 text-muted hover:text-link"><ArrowLeft size={16} aria-hidden="true" className="shrink-0" /> <span className="truncate">{prev.node.t}</span></Link> : <span />}
            {next ? <Link href={docsHref(p.id, next.slugs)} className="inline-flex max-w-[45%] items-center gap-2 text-muted hover:text-link"><span className="truncate">{next.node.t}</span> <ArrowRight size={16} aria-hidden="true" className="shrink-0" /></Link> : <span />}
          </div>
        </nav>
      )}
      <CtaBand />
    </>
  );
}
