import Link from "next/link";
import PageHero from "@/components/PageHero";
import { Section } from "@/components/Bits";

export default function NotFound() {
  return (
    <>
      <PageHero title="We could not find that page" lead="The address may have changed, or it may have a typing mistake. Here are good places to continue." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/", title: "Home", text: "Start from the beginning." },
            { href: "/products", title: "Products", text: "ERPNext and the Frappe apps we set up." },
            { href: "/docs", title: "Documentation library", text: "Every page of the ERPNext and HR docs." },
            { href: "/search", title: "Search", text: "Find a module, a feature or a guide." },
          ].map((l) => (
            <li key={l.href}><Link href={l.href} className="card card-link block"><span className="font-display text-lg font-semibold text-ink">{l.title}</span><span className="mt-1 block text-sm text-muted">{l.text}</span></Link></li>
          ))}
        </ul>
        <p className="mt-8 text-muted">Still stuck? <Link href="/contact" className="font-semibold text-link hover:underline">Tell us what you were looking for</Link>.</p>
      </Section>
    </>
  );
}
