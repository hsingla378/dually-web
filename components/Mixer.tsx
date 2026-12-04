"use client";

import { useId, useRef, useState } from "react";
import {
  ChevronRight,
  Globe,
  Mic,
  MicOff,
  Music,
  Pin,
  Podcast,
  RotateCcw,
  SlidersVertical,
  Tv,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { gainForPercent, gainForPosition, percentForGain, positionForGain, UNITY } from "@/lib/taper";
import { meterFraction, useAnimationLoop, wobble } from "./useAnimationLoop";

/*
 * A working copy of Dually's menu bar panel with made-up apps. It mirrors the real panel's layout,
 * labels and slider curve (VolumeTaper), and every control changes this simulation's state. It
 * doesn't produce or change any sound.
 */

type AppDef = {
  id: string;
  name: string;
  icon: LucideIcon;
  tint: string;
  /** Typical level in dBFS while playing; null when the app isn't playing. */
  base: number | null;
  speech?: boolean;
  status: string;
  pinned?: boolean;
};

const APPS: AppDef[] = [
  { id: "music", name: "Music", icon: Music, tint: "from-[#ff6b86] to-[#e02a4f]", base: -17, status: "Playing", pinned: true },
  { id: "browser", name: "Browser", icon: Globe, tint: "from-[#6ccaff] to-[#0b6fe0]", base: -15, speech: true, status: "Playing" },
  { id: "video", name: "Video", icon: Tv, tint: "from-[#55555b] to-[#202024]", base: null, status: "Not running", pinned: true },
  { id: "podcasts", name: "Podcasts", icon: Podcast, tint: "from-[#d78cf3] to-[#8638cf]", base: null, status: "Ready" },
];

const DEVICES = ["Headphones", "MacBook Speakers", "Studio Display"];
const OUTPUTS = ["Same as app", "System output", ...DEVICES, "Headphones + MacBook Speakers"];
const PRESETS = ["Flat", "Bass Boost", "Bass Reducer", "Late Night", "Loudness", "Acoustic", "Classical", "Jazz"];
const CALLS = ["Use the global setting", "Never lower", "Lower to 50%"];

type AppState = { gain: number; muted: boolean; output: string; balance: number; mono: boolean; eq: string; calls: string };
const neutral: AppState = { gain: 1, muted: false, output: OUTPUTS[0], balance: 0, mono: false, eq: "Flat", calls: CALLS[0] };

const PROFILES: Record<string, Record<string, Partial<AppState>>> = {
  Work: { music: { gain: gainForPercent(74), eq: "Bass Boost" }, browser: { gain: gainForPercent(180) }, podcasts: { muted: true } },
  Focus: { music: { gain: gainForPercent(45), eq: "Late Night" }, browser: { gain: gainForPercent(100) }, podcasts: { muted: true }, video: { muted: true } },
  "Movie night": { music: { muted: true }, browser: { gain: gainForPercent(130), output: "Studio Display" }, video: { gain: gainForPercent(160) } },
};

function profileState(name: string): Record<string, AppState> {
  return Object.fromEntries(APPS.map((app) => [app.id, { ...neutral, ...PROFILES[name][app.id] }]));
}

const isAdjusted = (s: AppState) =>
  s.gain !== 1 || s.muted || s.output !== OUTPUTS[0] || s.balance !== 0 || s.mono || s.eq !== "Flat" || s.calls !== CALLS[0];

export function Mixer() {
  const [enabled, setEnabled] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [device, setDevice] = useState(DEVICES[0]);
  const [systemVolume, setSystemVolume] = useState(62);
  const [profile, setProfile] = useState("Work");
  const [apps, setApps] = useState(() => profileState("Work"));
  const [open, setOpen] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const meters = useRef(new Map<string, { fill: HTMLDivElement | null; peak: HTMLDivElement | null; hold: number }>());

  const update = (id: string, change: Partial<AppState>) => setApps((all) => ({ ...all, [id]: { ...all[id], ...change } }));
  const adjusted = APPS.filter((app) => isAdjusted(apps[app.id])).length;
  const status = [
    enabled ? (adjusted ? `Adjusting ${adjusted} app${adjusted === 1 ? "" : "s"}` : "Idle") : "Paused, apps play as usual",
    micMuted ? "Microphone muted" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // Level of an app as Dually's meter would show it, in dBFS. Meters exist only for processed apps.
  const level = (app: AppDef, t: number) => {
    const s = apps[app.id];
    if (!enabled || app.base === null || s.muted) return -Infinity;
    const db = app.base + 20 * Math.log10(Math.max(s.gain, 1e-6)) + (t === 0 ? 0 : wobble(APPS.indexOf(app), t, !!app.speech));
    return Math.min(db, -0.5); // the limiter keeps boosted audio below full scale
  };

  useAnimationLoop(panel, (t) => {
    for (const app of APPS) {
      const meter = meters.current.get(app.id);
      if (!meter?.fill) continue;
      const fraction = meterFraction(level(app, t));
      meter.hold = Math.max(fraction, meter.hold - 0.006);
      meter.fill.style.transform = `scaleX(${fraction})`;
      if (meter.peak) meter.peak.style.left = `${meter.hold * 100}%`;
    }
  });

  return (
    <div className="w-full max-w-[400px]">
      {/* A sliver of the macOS menu bar, to show where Dually lives. */}
      <div className="mb-2 flex h-7 items-center justify-end gap-1 rounded-lg bg-white/[0.04] px-2 text-fg/80" aria-hidden="true">
        <span className="font-mono text-[11px] text-faint">menu bar</span>
        <span className="flex-1" />
        <span className="grid h-5 w-7 place-items-center rounded-[5px] bg-white/[0.14] text-fg">
          {micMuted ? <MicOff size={13} strokeWidth={2.2} /> : <SlidersVertical size={13} strokeWidth={2.2} />}
        </span>
      </div>

      <div
        ref={panel}
        role="group"
        aria-label="Simulated Dually panel"
        className="overflow-hidden rounded-[14px] border border-white/[0.11] bg-panel/95 text-[13px] text-fg shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8),0_0_0_0.5px_rgb(0_0_0/0.6)]"
      >
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold leading-tight">Dually</div>
            <div className="truncate text-[12px] leading-tight text-muted" aria-live="polite">
              {status}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMicMuted((m) => !m)}
            aria-pressed={micMuted}
            aria-label="Mute microphone"
            className={`grid size-8 place-items-center rounded-md transition-colors hover:bg-white/10 ${micMuted ? "text-mute" : "text-muted"}`}
          >
            {micMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <Switch checked={enabled} onChange={setEnabled} label="Dually processing" />
        </div>

        {/* Output */}
        <div className="border-b border-white/[0.07] px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-wider text-muted">OUTPUT</span>
            <select
              aria-label="System output device"
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="mac-select py-1 text-right text-[13px] font-medium"
            >
              {DEVICES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="mt-1 flex items-center gap-3">
            <Volume2 size={15} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={100}
              value={systemVolume}
              onChange={(e) => setSystemVolume(+e.target.value)}
              aria-label={`${device} volume`}
              aria-valuetext={`${systemVolume}%`}
              className="mac-slider"
              style={{ ["--fill" as string]: `${systemVolume}%` }}
            />
            <span className="w-11 shrink-0 text-right tabular text-[12px] text-muted">{systemVolume}%</span>
          </div>
        </div>

        {/* Apps */}
        <div className="px-2 pt-3 pb-1">
          <div className="px-2 pb-1 font-mono text-[11px] tracking-wider text-muted">APPS</div>
          <ul>
            {APPS.map((app) => (
              <AppRow
                key={app.id}
                app={app}
                state={apps[app.id]}
                enabled={enabled}
                open={open === app.id}
                onToggle={() => setOpen((o) => (o === app.id ? null : app.id))}
                onChange={(change) => update(app.id, change)}
                restLevel={level(app, 0)}
                registerMeter={(kind, el) => {
                  const meter = meters.current.get(app.id) ?? { fill: null, peak: null, hold: 0 };
                  meter[kind] = el;
                  meters.current.set(app.id, meter);
                }}
              />
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5">
          <label className="flex items-center gap-1.5 text-[13px] font-medium">
            <span className="sr-only">Profile</span>
            <select
              value={profile}
              onChange={(e) => {
                setProfile(e.target.value);
                setApps(profileState(e.target.value));
              }}
              className="mac-select py-1"
            >
              {Object.keys(PROFILES).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setApps(Object.fromEntries(APPS.map((a) => [a.id, neutral])));
              setOpen(null);
            }}
            aria-label="Reset every app to its normal sound"
            title="Reset every app"
            className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-white/10 hover:text-fg"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function AppRow({
  app,
  state,
  enabled,
  open,
  onToggle,
  onChange,
  restLevel,
  registerMeter,
}: {
  app: AppDef;
  state: AppState;
  enabled: boolean;
  open: boolean;
  onToggle: () => void;
  onChange: (change: Partial<AppState>) => void;
  restLevel: number;
  registerMeter: (kind: "fill" | "peak", element: HTMLDivElement | null) => void;
}) {
  const optionsId = useId();
  const percent = percentForGain(state.gain);
  const boosted = state.gain > 1;
  const position = positionForGain(state.gain);
  const Icon = app.icon;
  const statusText = state.muted ? "Muted" : app.status;
  const rest = meterFraction(restLevel);

  return (
    <li className={`rounded-[10px] px-2 py-2 ${open ? "bg-white/[0.05]" : ""}`}>
      <div className="flex gap-3">
        <div className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-[8px] bg-gradient-to-b ${app.tint} shadow-sm`} aria-hidden="true">
          <Icon size={17} strokeWidth={2.2} className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 font-medium">
              {app.name}
              {app.pinned && <Pin size={11} className="text-faint" aria-label="Pinned" />}
            </span>
            <span className={`text-[12px] ${app.base === null || state.muted ? "text-muted" : "font-medium text-fg"}`}>{statusText}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ muted: !state.muted })}
              disabled={!enabled}
              aria-pressed={state.muted}
              aria-label={`Mute ${app.name}`}
              className={`-ml-1 grid size-7 shrink-0 place-items-center rounded-md transition-colors hover:bg-white/10 disabled:hover:bg-transparent ${state.muted ? "text-mute" : "text-muted"}`}
            >
              {state.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={1000}
                step={10}
                value={Math.round(position * 100) * 10}
                disabled={!enabled}
                onChange={(e) => onChange({ gain: gainForPosition(+e.target.value / 1000) })}
                aria-label={`${app.name} volume`}
                aria-valuetext={`${percent}%${boosted ? ", boosted" : ""}`}
                className="mac-slider"
                style={{ ["--fill" as string]: `${position * 100}%`, ["--lit" as string]: boosted ? "rgb(255 159 10 / 0.75)" : undefined }}
              />
              {/* The 100 % detent */}
              <span className="pointer-events-none absolute top-[17px] h-[5px] w-px bg-white/35" style={{ left: `calc(${UNITY * 100}% + ${(0.5 - UNITY) * 22}px)` }} aria-hidden="true" />
            </div>
            <span className={`w-11 shrink-0 text-right tabular text-[12px] ${boosted ? "font-medium text-boost" : "text-muted"}`}>
              {state.muted ? "—" : `${percent}%`}
            </span>
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              aria-controls={optionsId}
              aria-label={`${app.name} options`}
              className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-white/10 hover:text-fg"
            >
              <ChevronRight size={15} className={`transition-transform ${open ? "rotate-90" : ""}`} />
            </button>
          </div>
          {/* Level meter: only for an app Dually is processing, like the app. */}
          <div className="relative mr-[4.75rem] ml-6 h-[3px] overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
            <div
              ref={(el) => registerMeter("fill", el)}
              className={`absolute inset-0 origin-left rounded-full ${boosted ? "bg-boost" : "bg-meter"}`}
              style={{ transform: `scaleX(${rest})` }}
            />
            <div
              ref={(el) => registerMeter("peak", el)}
              className="absolute top-0 h-full w-[2px] bg-white/70"
              style={{ left: `${rest * 100}%`, opacity: rest > 0 ? 1 : 0 }}
            />
          </div>
        </div>
      </div>

      {open && (
        <div id={optionsId} className="mt-3 ml-11 grid grid-cols-[6.5rem_1fr] items-center gap-x-3 gap-y-2 border-t border-white/[0.07] pt-3 text-[12.5px]">
          <span className="text-muted">Output</span>
          <select aria-label={`${app.name} output`} value={state.output} onChange={(e) => onChange({ output: e.target.value })} className="mac-select min-w-0 py-0.5 font-medium">
            {OUTPUTS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <span className="text-muted">Balance</span>
          <div className="flex items-center gap-2 text-[11px] text-muted">
            L
            <input
              type="range"
              min={-100}
              max={100}
              value={state.balance}
              onChange={(e) => onChange({ balance: Math.abs(+e.target.value) < 6 ? 0 : +e.target.value })}
              aria-label={`${app.name} balance`}
              aria-valuetext={state.balance === 0 ? "Centre" : `${Math.abs(state.balance)}% ${state.balance < 0 ? "left" : "right"}`}
              className="mac-slider"
              style={{ ["--fill" as string]: `${(state.balance + 100) / 2}%`, ["--lit" as string]: "rgb(255 255 255 / 0.16)" }}
            />
            R
          </div>
          <span className="text-muted">Mono</span>
          <Switch checked={state.mono} onChange={(mono) => onChange({ mono })} label={`${app.name} mono`} small />
          <span className="text-muted">Equalizer</span>
          <select aria-label={`${app.name} equalizer`} value={state.eq} onChange={(e) => onChange({ eq: e.target.value })} className="mac-select min-w-0 py-0.5 font-medium">
            {PRESETS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <span className="text-muted">During calls</span>
          <select aria-label={`${app.name} during calls`} value={state.calls} onChange={(e) => onChange({ calls: e.target.value })} className="mac-select min-w-0 py-0.5 font-medium">
            {CALLS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <span />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onChange(neutral)}
              className="rounded-md bg-white/10 px-2.5 py-1 text-[12px] font-medium transition-colors hover:bg-white/15"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function Switch({ checked, onChange, label, small }: { checked: boolean; onChange: (v: boolean) => void; label: string; small?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 rounded-full transition-colors ${small ? "h-[18px] w-[30px]" : "h-[22px] w-[38px]"} ${checked ? "bg-mint-2" : "bg-white/20"}`}
    >
      <span
        className={`absolute top-[2px] left-[2px] rounded-full bg-white shadow transition-transform ${small ? "size-[14px]" : "size-[18px]"} ${
          checked ? (small ? "translate-x-[12px]" : "translate-x-[16px]") : ""
        }`}
      />
    </button>
  );
}
