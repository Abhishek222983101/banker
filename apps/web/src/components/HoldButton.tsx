"use client";
// Adapted from 21st.dev #23527 "Hold to Confirm" by ddoemonn, reduced to a single ease + keyboard support for BANKER.
import { useCallback, useEffect, useId, useRef, useState } from "react";

export function HoldButton({ onConfirm, disabled, className = "", children, holdMs = 650, describe }: { onConfirm: () => void; disabled?: boolean; className?: string; children: React.ReactNode; holdMs?: number; describe?: string }) {
  const [holding, setHolding] = useState(false);
  const [committed, setCommitted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const descId = useId();
  const clear = useCallback(() => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } setHolding(false); }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const start = useCallback(() => {
    if (disabled || committed || timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null; setHolding(false); setCommitted(true); onConfirm();
      setTimeout(() => setCommitted(false), 1200);
    }, holdMs);
  }, [disabled, committed, holdMs, onConfirm]);
  return (
    <button
      type="button" disabled={disabled || committed}
      className={`btn primary big hold-btn ${holding ? "holding" : ""} ${className}`}
      onPointerDown={(e) => { e.preventDefault(); start(); }} onPointerUp={clear} onPointerLeave={clear} onPointerCancel={clear}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") clear(); }}
      onContextMenu={(e) => e.preventDefault()}
      aria-describedby={descId}
    >
      <span className="hold-fill" aria-hidden="true" />
      {children}
      <span id={descId} className="sr">{describe || "Press and hold to confirm."}</span>
    </button>
  );
}
