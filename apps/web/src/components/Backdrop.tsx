"use client";
import { useEffect, useRef } from "react";

/** Pointer spotlight, adapted from "Spotlight Background" (ruixen.ui, 21st.dev #7645). Colours are ours; it writes CSS variables instead of re-rendering. */
export function Spotlight({ size = 520 }: { size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, host = el?.parentElement;
    if (!el || !host || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => { const r = host.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); el.style.opacity = "1"; };
    const leave = () => { el.style.opacity = "0"; };
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  return <div ref={ref} className="bd-spot" style={{ ["--spot" as string]: `${size}px` }} aria-hidden="true" />;
}
