import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import ModuleExplorer from "@/components/ModuleExplorer";
import Paths from "@/components/Paths";
import CompareToggle from "@/components/CompareToggle";
import HomeGuide from "@/components/HomeGuide";
import MeetUs from "@/components/MeetUs";
import Reveal from "@/components/Reveal";
import TrialCta from "@/components/TrialCta";
import { LinkCard } from "@/components/Bits";
import { apps } from "@/lib/apps";
import { groups, modules } from "@/lib/modules";
import { toExplorerData } from "@/lib/explorer";
import { moduleHref } from "@/lib/util";

const guide = [
  { id: "difference", label: "See the difference" },
  { id: "products", label: "What we implement" },
  { id: "modules", label: "Every module" },
  { id: "workspace", label: "Try a sample workspace" },
  { id: "learn", label: "Read the library" },
  { id: "paths", label: "Where to start" },
  { id: "talk", label: "Talk to us" },
];

export default function Home() {
  return (
    <>
      <HomeGuide items={guide} />
      <Hero />
      <TrustStrip />

      <section id="difference" className="section">
        <Reveal className="container-wide">
          <div className="max-w-2xl">
            <h2 className="heading">See the difference.</h2>
            <p className="lead mt-5">Pick a question every owner asks. See where the answer lives today, and where it lives in one system.</p>
          </div>
          <div className="mt-10"><CompareToggle /></div>
        </Reveal>
      </section>

      <section id="products" className="section border-t border-line">
        <Reveal className="container-page">
          <div className="max-w-2xl">
            <h2 className="heading">You run the business. We handle the software.</h2>
            <p className="lead mt-5">These are the products we implement for you, from ERPNext to the apps that sit beside it.</p>
          </div>
          <div className="card mt-10 grid gap-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-7">
              <span className="pill">Our main product</span>
              <h3 className="mt-4 font-display text-3xl font-semibold text-ink">ERPNext</h3>
              <p className="lead mt-3">Accounts, sales, buying, stock, manufacturing, people and customers in one open-source system.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/products/erpnext" className="btn-primary" data-track="home_erpnext">Explore ERPNext</Link>
                <Link href="/products" className="btn-secondary" data-track="home_products">All products</Link>
              </div>
            </div>
            <div className="lg:col-span-5"><TrialCta /></div>
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {apps.slice(0, 4).map((a) => (<li key={a.slug}><LinkCard href={`/products/${a.slug}`} title={a.name} text={a.short} /></li>))}
          </ul>
        </Reveal>
      </section>

      <section id="modules" className="section border-y border-line bg-surface">
        <Reveal className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <h2 className="heading">Everything ERPNext can run</h2>
              <p className="lead mt-5">Pick a module to watch a sample document move through it, and see which other modules it works with.</p>
            </div>
            <div className="flex flex-wrap gap-3"><Link href="/resources/find-modules" data-track="home_quiz" className="btn-secondary !py-2 !text-sm">Not sure? Take the one-minute guide</Link><Link href="/products/erpnext/modules" data-track="home_all_modules" className="btn-quiet">See all modules <ArrowRight size={14} aria-hidden="true" className="ml-1.5" /></Link></div>
          </div>
          <div className="mt-12"><ModuleExplorer modules={toExplorerData(modules)} groups={[...groups]} /></div>
          <nav aria-label="All ERPNext modules" className="mt-8">
            <p className="text-sm font-semibold text-ink">Or go straight to a module</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {modules.map((m) => (<li key={m.slug}><Link href={moduleHref(m.slug)} className="text-muted transition-colors hover:text-link">{m.name}</Link></li>))}
            </ul>
          </nav>
        </Reveal>
      </section>

      <section id="workspace" className="section">
        <Reveal className="container-page flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="heading">Click through a sample workspace</h2>
            <p className="lead mt-4">Move a sample order forward, receive stock, approve leave, advance a work order. It uses made-up data and saves nothing, so you can try it freely.</p>
          </div>
          <Link href="/demo" data-track="home_demo" className="btn-primary shrink-0">Open the sample workspace</Link>
        </Reveal>
      </section>

      <section id="learn" className="section border-y border-line bg-surface">
        <Reveal className="container-page flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="heading">Want to go deeper? Read it all.</h2>
            <p className="lead mt-4">Every page of the official ERPNext and Frappe HR documentation, and the ERPNext website’s modules and industries, mapped in one library, with our view on each page.</p>
          </div>
          <Link href="/docs" data-track="home_docs" className="btn-primary shrink-0">Open the documentation library</Link>
        </Reveal>
      </section>

      <div id="paths"><Paths /></div>

      <section id="talk" className="section">
        <Reveal className="container-wide">
          <MeetUs />
        </Reveal>
      </section>
    </>
  );
}
