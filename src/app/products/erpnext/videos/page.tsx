import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import VideoLibrary from "@/components/VideoLibrary";

export const metadata: Metadata = {
  title: "ERPNext videos and courses",
  description: "Official ERPNext videos and courses from Frappe, organised by module, with previews.",
};

export default function VideosPage() {
  return (
    <>
      <PageHero title="ERPNext videos and courses" lead="Frappe’s official videos and courses, organised by module. We link to official ones only." crumbs={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: "ERPNext", href: "/products/erpnext" }, { label: "Videos" }]} />
      <VideoLibrary />
      <CtaBand />
    </>
  );
}
