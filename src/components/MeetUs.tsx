import Link from "next/link";
import { ArrowRight, Globe, Mail, MessageCircle } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { site, whatsappUrl } from "@/lib/site";

/** A business card, grown up: who we are, in our own colours, and the quickest ways to reach us. */
export default function MeetUs() {
  return (
    <div className="overflow-hidden rounded-3xl bg-[#07185a] text-white shadow-lift">
      <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:p-16">
        <div className="lg:col-span-5">
          <LogoMark onDark className="h-28 w-auto sm:h-36" />
          <p className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{site.name}</p>
          <p className="mt-2 flex items-center gap-3 text-lg font-medium text-[#fabf2b]">
            <span aria-hidden="true" className="h-0.5 w-8 rounded-full bg-[#fabf2b]" />
            Streamline Your Business
          </p>
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
            You run the business. We handle the software and the implementation.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#cfe0ff] sm:text-lg">
            We are a new, independent practice, and we work closely with every client. Tell us how your business runs today, and we will tell you honestly whether ERPNext fits.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={whatsappUrl("Hello Divine ERP Solutions, I would like to talk about my business process.")}
              target="_blank"
              rel="noopener noreferrer"
              data-track="meet_whatsapp"
              className="inline-flex items-center justify-center rounded-full bg-[#fabf2b] px-7 py-3.5 text-base font-semibold text-[#07185a] transition duration-300 hover:bg-[#ffd25c] active:scale-[0.98] motion-reduce:transition-none"
            >
              <MessageCircle size={18} aria-hidden="true" className="mr-2" /> Chat on WhatsApp
            </a>
            <Link href="/contact" data-track="meet_contact" className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-base font-semibold text-white transition duration-300 hover:border-white hover:bg-white/10 motion-reduce:transition-none">
              Send a message <ArrowRight size={16} aria-hidden="true" className="ml-2" />
            </Link>
          </div>
          <ul className="mt-8 flex flex-col gap-3 text-[#cfe0ff] sm:flex-row sm:gap-8">
            <li className="flex items-center gap-2.5">
              <Mail size={18} aria-hidden="true" className="text-[#fabf2b]" />
              <a href={`mailto:${site.email}`} className="hover:text-white hover:underline">{site.email}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe size={18} aria-hidden="true" className="text-[#fabf2b]" />
              <span>erpdivine.vercel.app</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
