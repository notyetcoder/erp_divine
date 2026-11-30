import SidebarShell from "@/components/Sidebar";
import { productsTree } from "@/lib/navTree";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <SidebarShell tree={productsTree()} heading="Products">{children}</SidebarShell>;
}
