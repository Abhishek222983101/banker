"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyableCommand({ command, label = "run" }: { command: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard optional */ }
  };
  return (
    <div className="cmd-box">
      <div className="cmd-head">
        <span className="label">{label}</span>
        <button type="button" className="cmd-copy" onClick={copy} aria-label={`Copy command: ${command}`}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="cmd-code"><code>$ {command}</code></pre>
    </div>
  );
}
