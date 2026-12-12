import type { NavNode } from "@/components/Sidebar";
import { modules } from "@/lib/modules";
import { apps } from "@/lib/apps";
import { industries, indiaTopics, compare } from "@/lib/erpnext";
import { guides, serviceList } from "@/lib/pages";
import { appFeatureHref, featureHref, moduleHref } from "@/lib/util";

export function productsTree(): NavNode[] {
  const indTop = industries.filter((i) => !i.parent);
  return [
    { title: "All products", href: "/products" },
    {
      title: "ERPNext",
      href: "/products/erpnext",
      children: [
        { title: "Overview", href: "/products/erpnext" },
        {
          title: "Modules",
          href: "/products/erpnext/modules",
          children: modules.map((m) => ({
            title: m.name,
            href: moduleHref(m.slug),
            children: m.covers.map((c) => ({ title: c.title, href: featureHref(m.slug, c.title) })),
          })),
        },
        {
          title: "Industries",
          href: "/products/erpnext/industries",
          children: indTop.map((i) => ({
            title: i.name,
            href: `/products/erpnext/industries/${i.slug}`,
            children: industries.filter((x) => x.parent === i.slug).map((x) => ({ title: x.name, href: `/products/erpnext/industries/${x.slug}` })),
          })),
        },
        { title: "India: GST and compliance", href: "/products/erpnext/india", children: indiaTopics.map((t) => ({ title: t.name, href: `/products/erpnext/india/${t.slug}` })) },
        { title: "Compare", href: "/products/erpnext/compare", children: compare.map((c) => ({ title: c.name, href: `/products/erpnext/compare/${c.slug}` })) },
        { title: "How it fits together", href: "/products/erpnext/flow" },
        { title: "What it costs", href: "/products/erpnext/cost" },
        { title: "Free 14-day trial", href: "/products/erpnext/trial" },
        { title: "Get started", href: "/products/erpnext/get-started" },
        { title: "Videos and courses", href: "/products/erpnext/videos" },
      ],
    },
    {
      title: "More Frappe apps",
      children: apps.map((a) => ({
        title: a.name,
        href: `/products/${a.slug}`,
        children: a.features.map((f) => ({ title: f.title, href: appFeatureHref(a.slug, f.title) })),
      })),
    },
  ];
}

export function resourcesTree(): NavNode[] {
  return [
    { title: "Resources", href: "/resources" },
    { title: "Documentation library", href: "/docs" },
    { title: "Which modules do you need?", href: "/resources/find-modules" },
    { title: "Guides", href: "/resources/guides", children: guides.map((g) => ({ title: g.title, href: `/resources/guides/${g.slug}` })) },
    { title: "Glossary", href: "/resources/glossary" },
    { title: "Checklists", href: "/resources/checklists" },
    { title: "Videos and courses", href: "/resources/videos" },
    { title: "Our services", href: "/services", children: serviceList.map((s) => ({ title: s.name, href: `/services/${s.slug}` })) },
  ];
}
