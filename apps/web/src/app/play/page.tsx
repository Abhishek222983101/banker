import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { PlayClient } from "@/components/PlayClient";

export const metadata = { title: "Play a case" };

export default function PlayPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">
        <div className="wrap">
          <div className="page-head">
            <div>
              <div className="section-kicker"><span className="chip live"><span className="dot" />DEVNET PILOT</span> &nbsp; NO WALLET EXTENSION</div>
              <h1>Take a seat at the Banker’s table.</h1>
              <p className="lead">Qualify for free, pick one lucky case, and play six sealed cases against a Banker whose offer is priced from live markets. The audience predicts every decision alongside you.</p>
            </div>
            <Link href="/rules" className="btn sm">Rules & limits</Link>
          </div>
          <PlayClient />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
