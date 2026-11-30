import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Building2, Users } from "lucide-react";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import DocsSearch from "@/components/DocsSearch";
import { Section } from "@/components/Bits";
import { docsHref, leafCount, productInfo, products } from "@/lib/docs";

export const metadata: Metadata = {
  title: "Documentation library: ERPNext, Frappe HR and more",
  description:
    "Every page of the official ERPNext and Frappe HR documentation, and the ERPNext website’s modules and industries, mapped in one place, with our own guide on each.",
};

const icons = { erpnext: BookOpen, hr: Users, website: Building2 };

const starts = [
  { label: "ERPNext introduction", href: "/docs/erpnext/introduction/introduction" },
  { label: "Sales invoice", href: "/docs/erpnext/selling/sales-transactions/sales-invoice" },
  { label: "Stock", href: "/docs/erpnext/stock" },
  { label: "Manufacturing", href: "/docs/erpnext/manufacturing" },
  { label: "Leave management", href: "/docs/hr/leave-management" },
  { label: "India payroll", href: "/docs/hr/india-payroll" },
  { label: "Industries", href: "/docs/website/industry" },
];

export default function DocsDashboard() {
  return (
    <>
      <PageHero
        title="Documentation library"
        lead="Every page of the official ERPNext and Frappe HR documentation, and the ERPNext website’s modules and industries, in one place. Pick where to start."
        crumbs={[{ label: "Home", href: "/" }, { label: "Docs" }]}
      />

      <Section>
        <ul className="grid gap-5 lg:grid-cols-3">
          {products.map((p) => {
            const info = productInfo[p.id];
            const Icon = icons[p.id as keyof typeof icons] ?? BookOpen;
            return (
              <li key={p.id} className="card flex flex-col lg:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-link"><Icon size={24} aria-hidden="true" /></span>
                <h2 className="mt-5 font-display text-2xl font-semibold text-ink">{info.short}</h2>
                <p className="mt-1 text-sm font-semibold text-link">{p.count} pages · {p.tree.length} sections</p>
                <p className="mt-3 leading-relaxed text-muted">{info.lead}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {p.tree.slice(0, 6).map((s) => (
                    <li key={s.s}><Link href={docsHref(p.id, [s.s])} className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-brand-300 hover:text-link">{s.t} <span className="font-semibold text-ink">{leafCount(s)}</span></Link></li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <Link href={docsHref(p.id)} data-track={`docs_open_${p.id}`} className="btn-primary w-full">{info.button} <ArrowRight size={16} aria-hidden="true" className="ml-2" /></Link>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Find a page" alt>
        <div className="max-w-2xl"><DocsSearch /></div>
        <p className="mt-8 text-sm font-semibold text-ink">Popular starting points</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {starts.map((s) => (<li key={s.href}><Link href={s.href} className="btn-quiet">{s.label}</Link></li>))}
        </ul>
      </Section>

      <Section title="How this library works">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card"><h3 className="font-display text-lg font-semibold text-ink">A map of every page</h3><p className="mt-2 text-sm leading-relaxed text-muted">Each official page has its own page here, in the same order and sections as Frappe’s documentation.</p></div>
          <div className="card"><h3 className="font-display text-lg font-semibold text-ink">Official content stays official</h3><p className="mt-2 text-sm leading-relaxed text-muted">Every page links to Frappe’s own page, which opens in a new tab. That page is always the most current.</p></div>
          <div className="card"><h3 className="font-display text-lg font-semibold text-ink">Our view on every page</h3><p className="mt-2 text-sm leading-relaxed text-muted">We add where it fits, how we would help, and a quick way to ask us about it.</p></div>
        </div>
        <p className="mt-6 max-w-2xl text-sm text-muted">The documentation belongs to Frappe. We are an independent ERP implementation service and not an official Frappe partner.</p>
      </Section>
      <CtaBand />
    </>
  );
}
