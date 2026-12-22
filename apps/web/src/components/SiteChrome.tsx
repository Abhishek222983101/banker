"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/#show", label: "The show" },
  { href: "/#how", label: "How it works" },
  { href: "/proofs", label: "Proofs" },
  { href: "/judges", label: "Judges" },
  { href: "/rules", label: "Rules" },
];

const PROGRAM_SHORT = "HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="BANKER home">
            <span className="brand-mark" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} />)}</span>
            <span>BANKER</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">GitHub</a>
          </nav>
          <div className="header-actions">
            <span className="chip devnet"><span className="dot" />DEVNET</span>
            <Link href="/play" className="btn sm">Play a case →</Link>
            <button className="mobile-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        <div className={`mobile-nav ${open ? "open" : ""}`}>
          {NAV.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}
          <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">GitHub</a>
          <Link href="/play" onClick={() => setOpen(false)} className="btn primary" style={{ marginTop: 8 }}>Play a case <ArrowRight size={15} /></Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-claim">
            <div className="footer-brand">
              <span className="brand-mark" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} />)}</span>
              <span>BANKER</span>
            </div>
            <div className="footer-kicker">THE SHOW · SOLANA BLITZ V11 · DEVNET PILOT</div>
            <h2 className="footer-title">Take a seat.<br />Or try to peek.</h2>
            <p className="footer-copy">Six cases sealed in a MagicBlock TEE. A Banker priced by live Oracle data. A free audience predicting every move. Every claim opens a transaction, a script, or an honest cut.</p>
            <div className="row footer-actions">
              <Link href="/play" className="btn primary">Play a case <ArrowRight size={16} /></Link>
              <Link href="/judges" className="btn footer-btn">Judge guide</Link>
              <a href="/demo/banker-demo.mp4" target="_blank" rel="noreferrer" className="btn ghost footer-btn">Watch 58s demo <ArrowUpRight size={14} /></a>
            </div>
          </div>

          <div className="footer-links">
            <div className="footer-col">
              <h4>Show</h4>
              <Link href="/play">Play a case</Link>
              <a href="/demo/banker-demo.mp4" target="_blank" rel="noreferrer">Watch 58s demo</a>
              <Link href="/episode/7/watch">Audience view</Link>
              <Link href="/rules">Rules &amp; formula</Link>
              <Link href="/#show">What happens live</Link>
              <Link href="/#sponsors">For sponsors</Link>
            </div>
            <div className="footer-col">
              <h4>Verify</h4>
              <Link href="/judges">Judge guide</Link>
              <Link href="/proofs">Proof wall</Link>
              <Link href="/rules#limits">Limits &amp; cuts</Link>
              <a href="https://github.com/Abhishek222983101/banker/blob/master/JUDGE-GUIDE.md" target="_blank" rel="noreferrer">Judge doc ↗</a>
              <a href={`https://explorer.solana.com/address/${PROGRAM_SHORT}?cluster=devnet`} target="_blank" rel="noreferrer">Program on Explorer ↗</a>
              <a href="https://github.com/Abhishek222983101/banker/blob/master/PROOFS.md" target="_blank" rel="noreferrer">Proof index ↗</a>
            </div>
            <div className="footer-col">
              <h4>Build</h4>
              <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">Source on GitHub ↗</a>
              <a href="https://github.com/Abhishek222983101/banker/tree/master/docs" target="_blank" rel="noreferrer">Docs ↗</a>
              <a href="https://github.com/Abhishek222983101/banker/blob/master/LIMITS.md" target="_blank" rel="noreferrer">LIMITS.md ↗</a>
              <a href="https://docs.magicblock.gg" target="_blank" rel="noreferrer">MagicBlock docs ↗</a>
              <a href="https://solana.com" target="_blank" rel="noreferrer">Solana ↗</a>
            </div>
          </div>
        </div>

        <div className="footer-status">
          <span className="chip on-stage"><span className="dot" />DEVNET PILOT</span>
          <span>PROGRAM <b>{PROGRAM_SHORT.slice(0, 8)}…{PROGRAM_SHORT.slice(-5)}</b></span>
          <span><b>FREE ENTRY</b> · SPONSOR-FUNDED TEST-USDC PRIZES · NO CASH VALUE</span>
          <span className="footer-status-right">SLOT <b>535682182</b> · 7 RUST TESTS · PROOFS ON REPO</span>
        </div>

        <div className="footer-note">
          <span>Solana Blitz v11 · Play the Market · Built on MagicBlock devnet. Devnet only; test USDC and devnet SOL have no cash value; no paid chance; not affiliated with any TV format.</span>
          <span>UI shell adapted from the owner’s Bunker / Qorescope prototypes. Selected 21st.dev components adapted and re-tokenised — credits in README. v11.0 · devnet</span>
        </div>
        <div className="footer-word" aria-hidden="true">BANKER</div>
      </div>
    </footer>
  );
}
