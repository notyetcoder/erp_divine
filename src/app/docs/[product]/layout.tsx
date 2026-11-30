import { notFound } from "next/navigation";
import SidebarShell from "@/components/Sidebar";
import { getProduct, productInfo, products } from "@/lib/docs";

export function generateStaticParams() {
  return products.map((p) => ({ product: p.id }));
}

export default function DocsProductLayout({ children, params }: { children: React.ReactNode; params: { product: string } }) {
  if (!getProduct(params.product)) notFound();
  return <SidebarShell src={`/docs-tree/${params.product}.json`} heading={productInfo[params.product].heading}>{children}</SidebarShell>;
}
