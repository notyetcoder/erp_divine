import Link from "next/link";
import { ArrowRight, Globe, Mail, MessageCircle } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { site, whatsappUrl } from "@/lib/site";

/** A copy of the printed visiting card, so what people hold and what they see online match. */
function CardFront() {
  return (
    <div className="relative mx-auto aspect-[7/12] w-64 overflow-hidden rounded-2xl bg-navy shadow-2xl ring-1 ring-white/10 sm:w-72 lg:-rotate-2">
      {/* the lighter panel on the right, and the gold stripe and bar from the printed card */}
      <div aria-hidden="true" className="absolute inset-0 bg-navy-soft [clip-path:polygon(84%_0,100%_0,100%_100%,87%_100%,72%_65%)]" />
      <svg aria-hidden="true" className="absolute right-0 top-0 h-[13%] w-[12%]" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0H30L100 78V100Z" className="fill-gold" />
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-gold" />

      <div className="relative flex h-full flex-col items-center justify-between px-6 pb-8 pt-9 text-center">
        <div className="flex flex-col items-center">
          <LogoMark onDark className="h-[5.5rem] w-[5.5rem]" />
          <p className="mt-5 font-display text-[2.1rem] font-semibold leading-none tracking-[0.14em] text-white">DIVINE</p>
          <p className="mt-2 text-[0.7rem] font-medium tracking-[0.42em] text-gold">ERP SOLUTIONS</p>
        </div>
        <p className="font-display text-xl font-bold leading-snug text-white">
          Less Manual Work.
          <span className="block text-gold">More Business.</span>
        </p>
        <div className="text-xs leading-relaxed text-white/80">
          <span aria-hidden="true" className="mx-auto mb-3 block h-px w-24 bg-white/25" />
          <p>{site.email}</p>
          <p>erpdivine.vercel.app</p>
        </div>
      </div>
    </div>
  );
}

/** Who we are, in the colours of the visiting card, and the quickest ways to reach us. */
export default function MeetUs() {
  return (
    <div className="overflow-hidden rounded-3xl bg-navy-soft text-white shadow-lift">
      <div className="grid gap-12 p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-16">
        <div className="lg:col-span-5">
          <CardFront />
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
            You run the business. We handle the software and the implementation.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            We are a new, independent practice, and we work closely with every client. Tell us how your business runs today, and we will tell you honestly whether ERPNext fits.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={whatsappUrl("Hello Divine ERP Solutions, I would like to talk about my business process.")}
              target="_blank"
              rel="noopener noreferrer"
              data-track="meet_whatsapp"
              className="inline-flex items-center justify-center rounded-full bg-gold px-7 py-3.5 text-base font-semibold text-navy transition duration-300 hover:bg-[#f7d070] active:scale-[0.98] motion-reduce:transition-none"
            >
              <MessageCircle size={18} aria-hidden="true" className="mr-2" /> Chat on WhatsApp
            </a>
            <Link href="/contact" data-track="meet_contact" className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-base font-semibold text-white transition duration-300 hover:border-white hover:bg-white/10 motion-reduce:transition-none">
              Send a message <ArrowRight size={16} aria-hidden="true" className="ml-2" />
            </Link>
          </div>
          <ul className="mt-8 flex flex-col gap-3 text-white/80 sm:flex-row sm:gap-8">
            <li className="flex items-center gap-2.5">
              <Mail size={18} aria-hidden="true" className="text-gold" />
              <a href={`mailto:${site.email}`} className="hover:text-white hover:underline">{site.email}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe size={18} aria-hidden="true" className="text-gold" />
              <span>erpdivine.vercel.app</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
