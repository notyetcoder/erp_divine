import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import VideoLibrary from "@/components/VideoLibrary";

export const metadata: Metadata = { title: "Official Frappe and ERPNext videos and courses", description: "Official videos and courses from Frappe about ERPNext, with previews." };

export default function VideoLibraryPage() {
  return (
    <>
      <PageHero title="Videos and courses" lead="Official videos and courses from Frappe. Nothing loads from YouTube until you press play." crumbs={[{ label: "Home", href: "/" }, { label: "Resources", href: "/resources" }, { label: "Videos" }]} />
      <VideoLibrary />
      <CtaBand />
    </>
  );
}
