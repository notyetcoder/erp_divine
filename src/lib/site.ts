export const site = {
  name: "Divine ERP Solutions",
  tagline: "Less Manual Work. More Business.",
  title: "ERPNext Implementation Service | Divine ERP Solutions",
  description:
    "ERPNext implementation and support for small and growing manufacturing and trading businesses. An independent service: setup, data migration and training.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://erpdivine.vercel.app",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919664775528",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "erpdivine@gmail.com",
  // Placeholder sections (case studies, team) stay hidden on the live site until this is "true".
  // The 1,000+ docs library pages are index-free by default (they are maps and guides, not articles).
  // Paste the token from Google Search Console ("HTML tag" method) here, or set it in Vercel
  googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
  docsIndexable: process.env.NEXT_PUBLIC_DOCS_INDEXABLE === "true",
  showPlaceholders: process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true",
};

export function whatsappUrl(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { href: "/docs", label: "Docs" },
  { href: "/demo", label: "Sample workspace" },
  { href: "/services", label: "Services" },
  { href: "/resources", label: "Resources" },
  { href: "/about", label: "About" },
];
