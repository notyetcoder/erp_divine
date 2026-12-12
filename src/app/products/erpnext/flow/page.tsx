import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import FlowMap from "@/components/FlowMap";
import { Faq, Section } from "@/components/Bits";

export const metadata: Metadata = {
  title: "How ERPNext fits together: the document flow",
  description:
    "See how a lead becomes a sale, how a purchase reaches the supplier, and how production, projects and accounts connect in ERPNext. Pick any document to see what comes before and after it.",
};

export default function FlowPage() {
  return (
    <>
      <PageHero
        title="How ERPNext fits together"
        lead="Every business document in ERPNext, and what it leads to. Follow a sale from the first enquiry to the money arriving, or pick any document to see what comes before and after it."
        crumbs={[{ label: "Home", href: "/" }, { label: "Product", href: "/products" }, { label: "ERPNext", href: "/products/erpnext" }, { label: "How it fits together" }]}
      />
      <Section>
        <FlowMap />
      </Section>
      <Section title="Questions" alt>
        <Faq
          items={[
            { q: "Do I need every box?", a: "No. Most businesses start with a few, such as selling, buying, stock and accounts, and add others later. We agree the order with you before anything is set up." },
            { q: "What does “set up once” mean?", a: "Some records, such as customers, items, suppliers and the chart of accounts, are created once and then reused by every document that needs them." },
            { q: "Is this exactly how my business will run?", a: "It shows the standard ERPNext way of working. We adjust it to how you work, and some steps can be skipped. For example, an invoice can be made straight from an order." },
          ]}
        />
      </Section>
      <CtaBand />
    </>
  );
}
