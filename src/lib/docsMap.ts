import { moduleHref, appFeatureHref } from "@/lib/util";

export type OurLink = { label: string; href: string };

const erpnextSection: Record<string, string> = {
  Accounting: "accounting", Assets: "assets", Buying: "buying", Selling: "selling", "ERPNext CRM": "crm", Stock: "stock",
  "Point of Sale": "pos", Manufacturing: "manufacturing", Subcontracting: "manufacturing", Quality: "quality", Projects: "projects",
  Support: "support", "E-commerce": "website", Website: "website",
};

const websiteModule: Record<string, string> = {
  Accounting: "accounting", Procurement: "buying", Sales: "selling", CRM: "crm", Stock: "stock", Manufacturing: "manufacturing",
  Projects: "projects", Assets: "assets", "Point of Sale": "pos", Quality: "quality", Support: "support",
};

const industry: Record<string, string> = {
  manufacturing: "manufacturing", "trading-and-distribution": "trading-and-distribution", retail: "retail", "e-commerce": "e-commerce",
  "engineering-and-construction-epc": "engineering-epc", education: "education", healthcare: "healthcare",
  "professional-services": "professional-services", "financial-services": "financial-services", "non-profit": "non-profit",
};

const compareBy: [RegExp, string][] = [[/odoo/i, "odoo"], [/\bsap\b/i, "sap-business-one"], [/zoho/i, "zoho"], [/quickbooks/i, "quickbooks"], [/salesforce/i, "salesforce"], [/netsuite/i, "netsuite"]];

/** Where our own site has something on the same topic. */
export function ourPages(product: string, trailTitles: string[], title: string, trailSlugs: string[]): { module?: string; links: OurLink[] } {
  const links: OurLink[] = [];
  let moduleSlug: string | undefined;
  const top = trailTitles[0] ?? title;
  const add = (label: string, href: string) => links.some((l) => l.href === href) || links.push({ label, href });

  if (product === "erpnext") {
    moduleSlug = erpnextSection[top];
    if (moduleSlug) add(`${top} module on our site`, moduleHref(moduleSlug));
    if (top === "Regional") add("ERPNext for India", "/products/erpnext/india");
    if (top === "Integrations") add("Our integrations service", "/services/integrations");
    if (top === "Customization") add("Custom apps and automation", "/services/custom-apps");
    if (top === "Data Management") add("Our data migration service", "/services/data-migration");
    if (top === "Industry") add("ERPNext industries", "/products/erpnext/industries");
    if (["Introduction", "Setup", "Configurations", "Users and Permissions", "Data Model"].includes(top)) add("How an implementation runs", "/process");
    if (top === "Help Articles") add("Common questions", "/process");
  } else if (product === "hr") {
    moduleSlug = "hr";
    add("HR and Payroll module on our site", moduleHref("hr"));
    add("Frappe HR on our site", "/products/frappe-hr");
    if (top === "Frappe HR Mobile") add("Mobile app", appFeatureHref("frappe-hr", "Mobile app"));
  } else {
    const slug = trailSlugs[trailSlugs.length - 1];
    if (top === "Modules") {
      const m = websiteModule[title];
      if (m) { moduleSlug = m; add(`${title} module on our site`, moduleHref(m)); }
      if (title === "HR & Payroll") add("Frappe HR on our site", "/products/frappe-hr");
      if (title === "No-Code Builder") add("Frappe Framework on our site", "/products/framework");
    }
    if (top === "Industry" && industry[slug]) add(`${title} on our site`, `/products/erpnext/industries/${industry[slug]}`);
    if (top === "Pricing") add("What ERPNext costs", "/products/erpnext/cost");
    const c = compareBy.find(([re]) => re.test(title));
    if (c) add(`ERPNext and ${title}`, `/products/erpnext/compare/${c[1]}`);
  }
  if (/\b(GST|India|e-?invoice|e-?way|TDS|TCS|HSN|GSTR)\b/i.test(title) || /gst|india/i.test(trailTitles.join(" "))) add("ERPNext for India: GST and compliance", "/products/erpnext/india");
  return { module: moduleSlug, links };
}

/** Our module → the matching section in the docs library. */
export const docsSectionFor: Record<string, string> = {
  accounting: "/docs/erpnext/accounting", selling: "/docs/erpnext/selling", buying: "/docs/erpnext/buying", stock: "/docs/erpnext/stock",
  manufacturing: "/docs/erpnext/manufacturing", crm: "/docs/erpnext/erpnext-crm", hr: "/docs/hr", projects: "/docs/erpnext/projects",
  support: "/docs/erpnext/support", assets: "/docs/erpnext/assets", quality: "/docs/erpnext/quality", pos: "/docs/erpnext/point-of-sale",
  website: "/docs/erpnext/e-commerce",
};
