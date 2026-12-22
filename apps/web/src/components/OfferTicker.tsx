"use client";
// Adapted from 21st.dev #29806 "Trading Number Ticker" by shadcnspace,
// reduced to a real-value-only ticker for BANKER. Original demo/random stats removed.
import { useEffect, useRef, useState } from "react";

export function OfferTicker({ value, format, duration = 600, className = "" }: { value: number; format: (n: number) => string; duration?: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const reduced = useRef(false);
  useEffect(() => {
    if (typeof window !== "undefined") reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) { setShown(value); from.current = value; return; }
    const start = performance.now();
    const a = from.current, b = value, d = duration;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / d, 1);
      const e = 1 - Math.pow(1 - p, 3);
      const cur = a + (b - a) * e;
      setShown(cur);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = b;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={`tabular ${className}`}>{format(shown)}</span>;
}
