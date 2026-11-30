/**
 * Frappe’s official “Learn ERPNext” video library, from docs.frappe.io.
 *
 * Every entry links to Frappe’s own page for that video. Add an `id` (the YouTube ID that
 * Frappe embeds on that page) to show an inline preview. Only add an id you have checked on
 * Frappe’s page. Without an id, the video shows as a card that opens Frappe’s page.
 */
export type Video = { title: string; slug: string; category: string; id?: string };

const DOCS = "https://docs.frappe.io/erpnext/v13/user/videos/learn";
export const videoPage = (slug: string) => `${DOCS}/${slug}`;
export const videoLibraryUrl = DOCS;

const cat = (category: string, items: [string, string, string?][]): Video[] =>
  items.map(([title, slug, id]) => ({ title, slug, category, id }));

export const library: Video[] = [
  ...cat("Full demonstrations", [
    ["ERPNext for Manufacturers (make to order)", "manufacturing-make-to-order"],
    ["ERPNext for Manufacturers (engineer to order)", "manufacturing-engineer-to-order"],
    ["ERPNext for Distributors", "distributors"],
    ["ERPNext for Retailers", "retailers"],
    ["ERPNext for Services Business", "services"],
    ["ERPNext for Education", "education"],
  ]),
  ...cat("Using ERPNext", [["User interface and navigation", "navigation", "j60xyNFqX_A"]]),
  ...cat("Setting up", [
    ["Users and permissions", "user-and-permission"], ["Data import tool", "data-import-tool"], ["Printing and branding", "printing-and-branding"],
    ["Customer and supplier", "customer-and-supplier"], ["Item and pricing", "item"], ["Opening stock", "opening-stock"],
    ["Chart of accounts", "chart-of-accounts"], ["Opening invoices creation tool", "opening-invoice-creation-tool"],
    ["Email account", "email-account"], ["Email inbox", "email-inbox"], ["File manager", "file-manager"],
  ]),
  ...cat("CRM and sales", [
    ["Customer relationship management", "lead-to-quotation"], ["Sales cycle", "sales-cycle"], ["Product bundle", "product-bundle", "dxv78E3UF0U"],
    ["Newsletter", "newsletter"], ["Taxes", "taxes"], ["Pricing rule", "pricing-rule"], ["Discounts", "discounts"],
  ]),
  ...cat("Buying", [["Material request", "material-request"], ["Request for quotation", "request-for-quotation"], ["Purchase cycle", "purchase-cycle"]]),
  ...cat("Stock", [
    ["Item variant", "item-variant"], ["Stock entries", "stock-entries"], ["Serialized inventory", "serialized-inventory"],
    ["Batched inventory", "batch-inventory"], ["Managing subcontracting", "subcontracting"], ["Quality inspection", "quality-inspection"], ["Fixed assets management", "fixed-assets"],
  ]),
  ...cat("Accounts", [["Accounts opening balances", "opening-account-balances"], ["Advance payments", "advance-payments"], ["Budgeting", "budgeting"]]),
  ...cat("Manufacturing", [["Bill of materials", "bill-of-materials"], ["Work order", "work-order"]]),
  ...cat("Human resources", [["Employees", "employee"], ["Leave management", "leave-management"], ["Expense claims", "expense-claim"], ["Employee advance", "employee-advance"]]),
  ...cat("Retail", [["Point of sale", "point-of-sale"]]),
  ...cat("Projects", [["Project management", "project-and-task"]]),
  ...cat("Website", [["Publish items on the website", "publish-items-on-website"], ["Shopping cart", "shopping-cart"]]),
  ...cat("Customization", [["Field customization", "field-customization"], ["Bulk update data", "bulk-update"], ["Workflow", "workflow"], ["Report builder", "report-builder"]]),
];

/** Which library videos belong on each ERPNext module page. */
export const moduleVideos: Record<string, string[]> = {
  selling: ["sales-cycle", "pricing-rule", "discounts", "product-bundle", "taxes"],
  buying: ["purchase-cycle", "material-request", "request-for-quotation"],
  stock: ["item", "stock-entries", "item-variant", "serialized-inventory", "batch-inventory", "opening-stock"],
  manufacturing: ["bill-of-materials", "work-order", "manufacturing-make-to-order", "subcontracting"],
  accounting: ["chart-of-accounts", "opening-account-balances", "advance-payments", "budgeting", "taxes"],
  crm: ["lead-to-quotation", "newsletter", "sales-cycle"],
  hr: ["employee", "leave-management", "expense-claim", "employee-advance"],
  projects: ["project-and-task"],
  pos: ["point-of-sale", "retailers"],
  website: ["publish-items-on-website", "shopping-cart"],
  assets: ["fixed-assets"],
  quality: ["quality-inspection"],
};

export function videosFor(moduleSlug: string): Video[] {
  const slugs = moduleVideos[moduleSlug] ?? [];
  return slugs.map((s) => library.find((v) => v.slug === s)).filter((v): v is Video => Boolean(v));
}

/** Frappe’s own learning site. Courses there are the best place to start from nothing. */
export const schoolCourses = [
  {
    title: "ERPNext courses on Frappe School",
    text: "Frappe’s own learning platform has courses on ERPNext, and Frappe points to it for the latest learning content.",
    href: "https://school.frappe.io/lms/courses?category=ERPNext",
  },
  {
    title: "Frappe Framework: low-code course for beginners",
    text: "The basics of Frappe and ERPNext: installing, creating apps, scripting, print formats, reports and web forms. Suited to beginners and Python developers.",
    href: "https://school.frappe.io/lms/courses/frappe-framework-course",
  },
];
