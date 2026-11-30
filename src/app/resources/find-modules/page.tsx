import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ModuleQuiz from "@/components/ModuleQuiz";
import CtaBand from "@/components/CtaBand";
import { Section } from "@/components/Bits";

export const metadata: Metadata = {
  title: "Which ERPNext modules do you need? A one-minute guide",
  description: "Answer four short questions and see which ERPNext modules to start with, which to add later, and whether it is too early for a system at all.",
};

export default function FindModulesPage() {
  return (
    <>
      <PageHero title="Which modules do you need?" lead="Four short questions. We will show where to start, what to add later, and, if it is early for you, we will say so." crumbs={[{ label: "Home", href: "/" }, { label: "Resources", href: "/resources" }, { label: "Find your modules" }]} />
      <Section><div className="max-w-3xl"><ModuleQuiz /></div></Section>
      <CtaBand />
    </>
  );
}
