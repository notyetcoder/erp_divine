import SidebarShell from "@/components/Sidebar";
import { resourcesTree } from "@/lib/navTree";

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return <SidebarShell tree={resourcesTree()} heading="Resources">{children}</SidebarShell>;
}
