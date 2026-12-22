"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, RotateCcw, Star, Trophy } from "lucide-react";
import replay from "@/data/replay.json";

const PRIZES = replay.cases.map((c) => c.valueMicro);
const TOP = Math.max(...PRIZES);
const POINTS = [300, 200, 100];
const usd = (micro: number) => `$${(micro / 1_000_000).toFixed(2)}`;
const RANKS: [number, string][] = [[0, "Rookie"], [300, "Regular"], [800, "High roller"], [1600, "Banker’s rival"]];
const KEY = "banker-warmup-best";

function shuffled() {
  const a = [...PRIZES];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** A free practice game: three picks to find the biggest of six prizes. Runs in the browser only. */
export function WarmUp() {
  const [cases, setCases] = useState<number[]>(PRIZES);
  const [picks, setPicks] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [burst, setBurst] = useState(0);
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => { setCases(shuffled()); try { setBest(Number(localStorage.getItem(KEY)) || 0); } catch { /* storage blocked */ } }, []);

  const won = picks.some((i) => cases[i] === TOP);
  const over = won || picks.length === 3;
  const gained = won ? POINTS[picks.length - 1] : 0;
  const rank = [...RANKS].reverse().find(([min]) => score >= min)!;
  const up = RANKS.find(([min]) => min > score);
  const progress = up ? ((score - rank[0]) / (up[0] - rank[0])) * 100 : 100;

  useEffect(() => { if (over) next.current?.focus({ preventScroll: true }); }, [over]);

  function pick(i: number) {
    if (over || picks.includes(i)) return;
    const p = [...picks, i]; setPicks(p);
    if (cases[i] === TOP) {
      const total = score + POINTS[p.length - 1] + streak * 50;
      setScore(total); setStreak(streak + 1); setBurst((b) => b + 1);
      if (total > best) { setBest(total); try { localStorage.setItem(KEY, String(total)); } catch { /* storage blocked */ } }
    } else if (p.length === 3) { setStreak(0); setScore(0); }
  }
  function again() { setPicks([]); setCases(shuffled()); }

  const line = won ? `Found it. +${gained + Math.max(0, streak - 1) * 50} points` : over ? "Missed it. The top case was hiding elsewhere." : picks.length ? `Not that one. ${3 - picks.length} ${picks.length === 2 ? "pick" : "picks"} left` : "Pick a case";

  return (
    <div className="wu">
      <div className="wu-hud">
        <div><Star size={17} /><span>Score</span><b>{score}</b></div>
        <div className={streak > 1 ? "hot" : ""}><Flame size={17} /><span>Streak</span><b>×{streak}</b></div>
        <div><Trophy size={17} /><span>Best</span><b>{best}</b></div>
        <div className="wu-rank"><span>{rank[1]}</span><i><em style={{ width: `${progress}%` }} /></i><span>{up ? `${up[1]} at ${up[0]}` : "Top rank"}</span></div>
      </div>
      <div className="wu-table">
        {cases.map((v, i) => {
          const open = over || picks.includes(i), top = v === TOP;
          return (
            <button key={i} type="button" onClick={() => pick(i)} disabled={open} className={`wu-case ${open ? "open" : ""} ${open && top ? "top" : ""} ${over && !picks.includes(i) ? "late" : ""}`} aria-label={open ? `Case ${i + 1}: ${usd(v)}` : `Open case ${i + 1}`}>
              <span className="wu-inner">
                <span className="wu-face wu-front"><i className="wu-handle" /><b>{i + 1}</b><i className="wu-lock l" /><i className="wu-lock r" /></span>
                <span className="wu-face wu-back"><b>{open ? usd(v) : ""}</b><small>{open ? (top ? "TOP CASE" : "not it") : ""}</small></span>
              </span>
            </button>
          );
        })}
        {burst > 0 && won ? <div className="wu-burst" key={burst} aria-hidden="true">{Array.from({ length: 26 }, (_, n) => <i key={n} style={{ ["--a" as string]: `${n * 13.85}deg`, ["--d" as string]: `${130 + (n % 5) * 46}px`, ["--c" as string]: ["#e8c980", "#8fe2b6", "#f4efe3", "#ff9c8f"][n % 4] }} />)}</div> : null}
      </div>
      <div className="wu-foot">
        <div className="wu-line" role="status"><span className="wu-lives" aria-hidden="true">{[0, 1, 2].map((n) => <i key={n} className={n < picks.length ? "used" : ""} />)}</span>{line}</div>
        <div className="row" style={{ gap: 8 }}>
          {over ? <button ref={next} type="button" className="btn" onClick={again}><RotateCcw size={16} /> Next round</button> : null}
          <Link href="/play" className="btn primary">Play the real show <ArrowRight size={16} /></Link>
        </div>
      </div>
    </div>
  );
}
