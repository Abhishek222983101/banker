import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { WatchClient } from "@/components/WatchClient";

export const metadata = { title: "Audience view" };

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main id="main"><WatchClient id={id} /></main>
      <SiteFooter />
    </>
  );
}
