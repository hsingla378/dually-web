"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, Music, Phone, PhoneOff, Video, type LucideIcon } from "lucide-react";
import { meterFraction, useAnimationLoop, useReducedMotion, wobble } from "./useAnimationLoop";

/*
 * Simulates what happens to other apps' sound when a call starts. Timings and depths follow
 * Dually's lab measurements (EXPERIMENTS.md): macOS ducked other audio by 30 dB over about 0.8 s;
 * in "During calls" mode Dually restores the level about 0.9 s after the call starts; "Always"
 * mode has no dip. No sound is played.
 */

type Mode = "off" | "during" | "always";
const MODES: { id: Mode; label: string; note: string }[] = [
  { id: "off", label: "Off", note: "macOS decides" },
  { id: "during", label: "During calls", note: "the default" },
  { id: "always", label: "Always", note: "no dip" },
];

const WINDOW = 10; // seconds of history on the chart
const DEPTH = -30; // macOS's duck, measured on a test device
const RAMP = 0.8; // how long macOS takes to duck
const DETECT = 0.9; // when Dually restores the level in "During calls" mode
const RECOVER = 1.0; // how long macOS takes to un-duck after the call

type Call = { start: number | null; end: number | null };

/** Level of the other apps relative to your setting, in dB, `now` seconds into the timeline. */
function relative(mode: Mode, call: Call, now: number): number {
  if (call.start === null) return 0;
  const macos = (s: number) => DEPTH * Math.min(1, Math.max(0, s) / RAMP);
  const during = (s: number) => {
    if (mode === "always") return 0;
    if (mode === "off" || s < DETECT) return macos(s);
    return macos(DETECT) * Math.max(0, 1 - (s - DETECT) / 0.15);
  };
  if (call.end === null || now < call.end) return during(now - call.start);
  const atEnd = during(call.end - call.start);
  return atEnd * Math.max(0, 1 - (now - call.end) / RECOVER);
}

const ghostOf = (call: Call, now: number) => relative("off", call, now);

// Chart geometry (SVG user units).
const W = 640;
const H = 220;
const TOP = 6; // dB at the top edge
const BOTTOM = -36; // dB at the bottom edge
const y = (db: number) => ((TOP - db) / (TOP - BOTTOM)) * H;
const GRID = [0, -10, -20, -30];

function pathFor(points: { t: number; v: number }[], now: number) {
  return points
    .map((p, i) => `${i ? "L" : "M"}${(((p.t - (now - WINDOW)) / WINDOW) * W).toFixed(1)},${y(p.v).toFixed(1)}`)
    .join("");
}

/** The whole story at once, for reduced motion: a call that starts 2 s into a 10 s window. */
function staticPaths(mode: Mode, active: boolean) {
  const call: Call = active ? { start: 2, end: null } : { start: null, end: null };
  const points = Array.from({ length: 201 }, (_, i) => (i / 200) * WINDOW);
  const now = WINDOW;
  return {
    actual: pathFor(points.map((t) => ({ t, v: relative(mode, call, t) })), now),
    ghost: pathFor(points.map((t) => ({ t, v: ghostOf(call, t) })), now),
    callX: active ? (2 / WINDOW) * W : null,
  };
}

export function CallDemo() {
  const [mode, setMode] = useState<Mode>("during");
  const [active, setActive] = useState(false);
  const [ended, setEnded] = useState(false);
  // Becomes true when Dually would have noticed the call (DETECT seconds in); only changes words.
  const [detected, setDetected] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const actualPath = useRef<SVGPathElement>(null);
  const ghostPath = useRef<SVGPathElement>(null);
  const callRect = useRef<SVGRectElement>(null);
  const meters = useRef<(HTMLDivElement | null)[]>([]);
  const state = useRef({ mode, call: { start: null, end: null } as Call, points: [] as { t: number; v: number; g: number }[] });

  useEffect(() => {
    state.current.mode = mode;
  }, [mode]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const toggleCall = () => {
    // Same time base as requestAnimationFrame, and current even if the loop was paused.
    const now = performance.now() / 1000;
    clearTimeout(timer.current);
    if (active) {
      state.current.call = { ...state.current.call, end: now };
      setActive(false);
      setEnded(true);
    } else {
      state.current.call = { start: now, end: null };
      setActive(true);
      setDetected(false);
      timer.current = setTimeout(() => setDetected(true), DETECT * 1000 + 150);
    }
  };

  useAnimationLoop(root, (seconds) => {
    const s = state.current;
    const last = s.points[s.points.length - 1];
    if (!last || seconds - last.t > 1 / 40) {
      s.points.push({ t: seconds, v: relative(s.mode, s.call, seconds), g: ghostOf(s.call, seconds) });
      while (s.points.length && s.points[0].t < seconds - WINDOW - 0.5) s.points.shift();
    }
    // Until ten seconds have passed, extend the first sample to the left edge: before the demo
    // started, nothing was on a call, so the level was steady.
    const first = s.points[0];
    const history = first.t > seconds - WINDOW ? [{ ...first, t: seconds - WINDOW - 0.1 }, ...s.points] : s.points;
    actualPath.current?.setAttribute("d", pathFor(history.map((p) => ({ t: p.t, v: p.v })), seconds));
    ghostPath.current?.setAttribute("d", pathFor(history.map((p) => ({ t: p.t, v: p.g })), seconds));
    const { start, end } = s.call;
    if (callRect.current) {
      const x0 = start === null ? W : Math.max(0, ((start - (seconds - WINDOW)) / WINDOW) * W);
      const x1 = end === null ? W : Math.max(0, ((end - (seconds - WINDOW)) / WINDOW) * W);
      callRect.current.setAttribute("x", x0.toFixed(1));
      callRect.current.setAttribute("width", Math.max(0, x1 - x0).toFixed(1));
    }
    const duck = relative(s.mode, s.call, seconds);
    [-17, -15].forEach((base, i) => {
      const meter = meters.current[i];
      if (meter) meter.style.transform = `scaleX(${meterFraction(base + duck + wobble(i + 3, seconds, i === 1))})`;
    });
  });

  // Before hydration, with reduced motion, or between frames: a complete static picture.
  const still = staticPaths(mode, active);
  const restDuck = reduced && active ? relative(mode, { start: 0, end: null }, 5) : 0;

  const phase = !active ? (ended ? "ended" : "idle") : mode === "during" && !detected ? "ducking" : "held";
  const caption = {
    idle: "No call. Music and the video play at the level you set.",
    ducking: "A call started. macOS is turning the other apps down…",
    held:
      mode === "off"
        ? "On a call. macOS has turned the other apps down by about 30 dB."
        : mode === "during"
          ? "On a call. Dually put Music and the video back at your level. The call app is left alone."
          : "On a call. Nothing dipped: Dually was already handling the other apps.",
    ended: "The call ended. Everything is back where you left it.",
  }[phase];

  return (
    <div ref={root} className="rounded-2xl border border-line bg-ink-2 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <fieldset>
          <legend className="eyebrow mb-2">Anti-ducking</legend>
          <div className="inline-flex rounded-lg border border-line bg-white/[0.03] p-0.5">
            {MODES.map((m) => (
              <label
                key={m.id}
                className={`relative cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-mint ${
                  mode === m.id ? "bg-white/[0.12] text-fg" : "text-muted hover:text-fg"
                }`}
              >
                <input type="radio" name="anti-ducking" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="sr-only" />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={toggleCall}
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
            active ? "bg-mute/15 text-mute hover:bg-mute/25" : "bg-call/15 text-call hover:bg-call/25"
          }`}
        >
          {active ? <PhoneOff size={16} /> : <Phone size={16} />}
          {active ? "End the call" : "Start a call"}
        </button>
      </div>

      <figure className="mt-5">
        {/* Lines are drawn in the SVG; the labels are HTML so they stay readable when the chart shrinks. */}
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="block h-44 w-full sm:aspect-[640/220] sm:h-auto"
            role="img"
            aria-labelledby="call-chart-title"
          >
            <title id="call-chart-title">
              Level of the other apps over the last ten seconds, relative to the level you set. A faint line shows what
              macOS does without Dually.
            </title>
            <rect ref={callRect} x={still.callX ?? W} y={0} width={still.callX === null ? 0 : W - still.callX} height={H} fill="rgb(48 209 88 / 0.07)" />
            {GRID.map((db) => (
              <line key={db} x1={0} x2={W} y1={y(db)} y2={y(db)} stroke="rgb(255 255 255 / 0.1)" strokeDasharray={db === 0 ? undefined : "3 5"} vectorEffect="non-scaling-stroke" />
            ))}
            <path ref={ghostPath} d={still.ghost} fill="none" stroke="rgb(255 255 255 / 0.32)" strokeWidth={1.75} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            <path ref={actualPath} d={still.actual} fill="none" stroke="var(--color-mint)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {GRID.map((db) => (
            <span
              key={db}
              aria-hidden="true"
              className="absolute right-1 -translate-y-[calc(100%+3px)] font-mono text-[11px] text-faint"
              style={{ top: `${(y(db) / H) * 100}%` }}
            >
              {db === 0 ? "your level" : `${db} dB`}
            </span>
          ))}
        </div>
        <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-muted">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded bg-mint" aria-hidden="true" /> Other apps with Dually
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0 w-5 border-t-2 border-dashed border-white/30" aria-hidden="true" /> Without Dually
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-call/30" aria-hidden="true" /> Call
          </span>
        </figcaption>
      </figure>

      <ul className="mt-5 divide-y divide-line border-y border-line">
        <DemoRow icon={Music} tint="from-[#ff6b86] to-[#e02a4f]" name="Music" status="Playing" meter={(el) => {
            meters.current[0] = el;
          }} rest={meterFraction(-17 + restDuck)} />
        <DemoRow icon={Globe} tint="from-[#6ccaff] to-[#0b6fe0]" name="Browser" status="Playing a video" meter={(el) => {
            meters.current[1] = el;
          }} rest={meterFraction(-15 + restDuck)} />
        <DemoRow icon={Video} tint="from-[#4fd77a] to-[#1f9c4a]" name="Meeting" status={active ? "In call · untouched" : "Not in a call"} callActive={active} />
      </ul>

      <p className="mt-4 min-h-[3rem] text-[15px] text-fg" aria-live="polite">
        {caption}
      </p>
    </div>
  );
}

function DemoRow({
  icon: Icon,
  tint,
  name,
  status,
  meter,
  rest = 0,
  callActive,
}: {
  icon: LucideIcon;
  tint: string;
  name: string;
  status: string;
  meter?: (el: HTMLDivElement | null) => void;
  rest?: number;
  callActive?: boolean;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 sm:flex-nowrap">
      <span className={`grid size-7 shrink-0 place-items-center rounded-[7px] bg-gradient-to-b ${tint}`} aria-hidden="true">
        <Icon size={15} strokeWidth={2.2} className="text-white" />
      </span>
      <span className="flex-1 text-sm font-medium sm:w-20 sm:flex-none sm:shrink-0">{name}</span>
      {/* On a phone the meter gets its own line under the name, so it has room to move. */}
      <span
        className="relative order-last ml-10 h-[3px] basis-[calc(100%-2.5rem)] overflow-hidden rounded-full bg-white/[0.08] sm:order-none sm:ml-0 sm:basis-auto sm:flex-1"
        aria-hidden="true"
      >
        {meter && <span ref={meter} className="absolute inset-0 origin-left rounded-full bg-meter" style={{ transform: `scaleX(${rest})` }} />}
      </span>
      <span className={`shrink-0 text-right text-xs sm:w-36 ${callActive ? "text-call" : "text-muted"}`}>{status}</span>
    </li>
  );
}
