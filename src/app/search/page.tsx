import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SearchBox from "@/components/SearchBox";
import { Section } from "@/components/Bits";
import { buildIndex } from "@/lib/searchIndex";

export const metadata: Metadata = { title: "Search", description: "Search modules, features, industries, guides and more.", robots: { index: false } };

export default function SearchPage() {
  return (
    <>
      <PageHero title="Search" lead="Find a module, a feature, a guide or a word." crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <Section>
        <p className="mb-6 text-sm text-muted">Looking for a specific page of the ERPNext or Frappe HR documentation? <Link href="/docs" className="font-semibold text-link hover:underline">Search the documentation library</Link>.</p>
        <SearchBox index={buildIndex()} />
      </Section>
    </>
  );
}
