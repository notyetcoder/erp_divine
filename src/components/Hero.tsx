import Link from "next/link";
import DashboardMock from "@/components/DashboardMock";
import HeroReveal from "@/components/HeroReveal";
import { whatsappUrl } from "@/lib/site";

export default function Hero() {
  return (
    <section id="home" className="overflow-hidden bg-gradient-to-b from-brand-50 via-page to-page">
      <div className="container-page pb-16 pt-14 text-center sm:pb-24 sm:pt-20 lg:pt-24">
        <h1 className="mx-auto max-w-4xl font-display text-[2.45rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink [text-wrap:balance] sm:text-6xl lg:text-[4.4rem]">
          From diaries and sheets to one clear system.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted [text-wrap:balance] sm:text-xl">
          ERPNext, set up properly for small manufacturing and trading businesses.
        </p>

        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link href="#explorer" data-track="hero_see_how" className="btn-primary">
            See how it works
          </Link>
          <a
            href={whatsappUrl("Hello Divine ERP Solutions, I would like to talk about my business process.")}
            target="_blank"
            rel="noopener noreferrer"
            data-track="hero_whatsapp"
            className="btn-secondary"
          >
            Chat on WhatsApp
          </a>
        </div>
        <p className="mt-5 text-sm text-muted">We have just started our business, and we work closely with every client.</p>

        <HeroReveal className="mx-auto mt-14 max-w-5xl text-left sm:mt-16">
          <DashboardMock />
        </HeroReveal>
      </div>
    </section>
  );
}
