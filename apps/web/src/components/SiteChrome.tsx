"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/#show", label: "The show" },
  { href: "/#how", label: "How it works" },
  { href: "/proofs", label: "Proofs" },
  { href: "/rules", label: "Rules" },
];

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
          <Link href="/play" onClick={() => setOpen(false)}>Play a case</Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand" style={{ marginBottom: 12 }}>
              <span className="brand-mark" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} />)}</span><span>BANKER</span>
            </div>
            <p className="muted" style={{ fontSize: 14, maxWidth: "34ch", marginBottom: 8 }}>Six cases. The Banker is the market. A live onchain game show on MagicBlock.</p>
            <p className="mono muted-small">Devnet pilot · test USDC has no cash value.</p>
          </div>
          <div className="footer-col">
            <h4>Show</h4>
            <Link href="/play">Play a case</Link>
            <a href="/demo/banker-demo.mp4" target="_blank" rel="noreferrer">Watch 60s demo</a>
            <Link href="/episode/7/watch">Audience view</Link>
            <Link href="/rules">Rules</Link>
            <Link href="/#show">What happens live</Link>
          </div>
          <div className="footer-col">
            <h4>Prove it</h4>
            <Link href="/proofs">Proofs</Link>
            <Link href="/rules#limits">Limits</Link>
            <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet" target="_blank" rel="noreferrer">Program</a>
          </div>
          <div className="footer-col">
            <h4>Build</h4>
            <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">Source</a>
            <a href="https://github.com/Abhishek222983101/banker/tree/master/docs" target="_blank" rel="noreferrer">Docs</a>
            <a href="https://docs.magicblock.gg" target="_blank" rel="noreferrer">MagicBlock docs</a>
            <a href="https://solana.com" target="_blank" rel="noreferrer">Solana</a>
          </div>
        </div>
        <div className="footer-note">
          <span>Solana Blitz v11 · Play the Market · Built on MagicBlock. Free entry, sponsor-funded devnet prizes. No paid chance. Not affiliated with any TV format.</span>
          <span>UI shell adapted from the owner’s Bunker / Qorescope prototypes. Selected components adapted from 21st.dev, re-tokenised — credits in README.</span>
        </div>
        <div className="halftone" aria-hidden="true">BANKER</div>
      </div>
    </footer>
  );
}
