import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { buildIndex } from "@/lib/searchIndex";
import { products, allPaths, docsHref } from "@/lib/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/products", "/products/erpnext", "/products/erpnext/modules", "/products/erpnext/industries", "/products/erpnext/india", "/products/erpnext/compare",
    "/products/erpnext/flow", "/products/erpnext/cost", "/products/erpnext/trial", "/products/erpnext/get-started", "/products/erpnext/videos", "/demo", "/services", "/process", "/process/checklist",
    "/resources", "/resources/find-modules", "/resources/guides", "/resources/glossary", "/resources/checklists", "/resources/videos", "/about", "/contact", "/legal"];
  // docs library: the dashboard, the three libraries and their top-level sections are listed.
  // Individual pages join the sitemap only when NEXT_PUBLIC_DOCS_INDEXABLE is "true".
  const docs = ["/docs", ...products.flatMap((p) => [docsHref(p.id), ...(site.docsIndexable ? allPaths(p) : p.tree.map((s) => [s.s])).map((path) => docsHref(p.id, path))])];
  const paths = Array.from(new Set([...fixed, ...docs, ...buildIndex().map((e) => e.href).filter((h) => !h.includes("#"))]));
  const now = new Date();
  return paths.map((path) => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency: "monthly" as const, priority: path === "" ? 1 : path.split("/").length <= 3 ? 0.8 : 0.6 }));
}
