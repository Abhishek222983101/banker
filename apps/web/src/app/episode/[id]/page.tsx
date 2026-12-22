import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { EpisodeClient } from "@/components/EpisodeClient";

export const metadata = { title: "Live episode" };

export default async function EpisodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main id="main"><EpisodeClient id={id} /></main>
      <SiteFooter />
    </>
  );
}
