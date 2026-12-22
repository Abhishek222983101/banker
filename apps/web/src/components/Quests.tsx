"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, EyeOff, ReceiptText, Scale, Tv, Users } from "lucide-react";

const QUESTS = [
  { t: "See the stage", b: "Open a case and watch the offer move.", href: "/#show", l: "Watch the replay", Icon: Tv },
  { t: "Try to peek", b: "Ask for the hidden cases. You get null back.", href: "/proofs#privacy", l: "Open privacy proof", Icon: EyeOff },
  { t: "Join the audience", b: "Guess TAKE or OPEN before the player does.", href: "/play", l: "Play the pilot", Icon: Users },
  { t: "Read the Banker’s rule", b: "One formula, one public curve, fixed caps.", href: "/rules", l: "Open rules", Icon: Scale },
  { t: "Check the receipt", b: "Every transaction on one page.", href: "/proofs", l: "Open proof wall", Icon: ReceiptText },
];
const KEY = "banker-quests";

/** The five-stop tour as quests: opening a stop stamps it, and the stamps stay in this browser. */
export function Quests() {
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(v)) setDone(v.filter((n) => Number.isInteger(n) && n >= 0 && n < 5)); } catch { /* storage blocked */ } }, []);
  function stamp(i: number) {
    const v = done.includes(i) ? done : [...done, i]; setDone(v);
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
  }
  return (
    <>
      <div className="quest-bar"><b>{done.length} of 5 stamps</b><i>{QUESTS.map((q, i) => <em key={q.t} className={i < done.length ? "on" : ""} />)}</i><span>{done.length === 5 ? "All five. You know this show." : "Open a stop to stamp it"}</span></div>
      <div className="tour-grid">
        {QUESTS.map(({ t, b, href, l, Icon }, i) => (
          <div className={`tour-card ${done.includes(i) ? "stamped" : ""}`} key={t}>
            <div className="tour-top"><span className="tour-icon"><Icon size={20} /></span><span className="n">{done.includes(i) ? <span className="quest-stamp"><Check size={12} /> DONE</span> : `${i + 1} / 5`}</span></div>
            <h3>{t}</h3><p>{b}</p>
            <Link href={href} onClick={() => stamp(i)}>{l} <ArrowRight size={13} /></Link>
          </div>
        ))}
      </div>
    </>
  );
}
