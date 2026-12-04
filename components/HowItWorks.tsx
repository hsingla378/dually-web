import { ArrowDown, ArrowRight } from "lucide-react";
import type { ReleaseState } from "@/lib/release-parse";
import { isPublic } from "@/lib/cta";
import { repoLinks } from "@/lib/site";
import { Section } from "./ui";

const flow = [
  { name: "The app", body: "Plays as it always does." },
  { name: "Process tap", body: "Core Audio gives Dually a live copy of the app’s sound and silences the original." },
  { name: "Dually", body: "Volume, EQ, effects and a limiter, on the real-time audio thread." },
  { name: "Your outputs", body: "One device or several, as you chose." },
];

const specs: [string, string][] = [
  ["Built with", "Swift 6, SwiftUI and AppKit"],
  ["Audio", "Core Audio process taps, from macOS 14.2"],
  ["Installs", "Only the app. No driver, system extension, helper or admin password"],
  ["Permissions", "One: System Audio Recording"],
  ["Network", "None. No network code, analytics, account or update check"],
  ["Chips", "Universal: Apple silicon and Intel²"],
  ["CPU at idle", "0.0 %¹"],
  ["Memory", "About 21 MB¹"],
  ["Per adjusted app", "About 0.5–0.75 % of one CPU core¹"],
  ["Tests", "108 automated tests; audio processing measured with real signals"],
];

export function HowItWorks({ release }: { release: ReleaseState }) {
  return (
    <Section
      id="how-it-works"
      channel="07"
      label="How it works"
      title="Native, light, and built on Core Audio."
      intro="Dually uses process taps, which macOS added in version 14.2, to take each app’s sound, process it and play it where you chose. It only taps the apps you’ve changed."
    >
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {flow.map((step, i) => (
          <li key={step.name} className="relative bg-ink-2 p-6">
            <p className="font-mono text-[12px] text-faint">{String(i + 1).padStart(2, "0")}</p>
            <h3 className={`mt-3 text-lg font-semibold tracking-tight ${step.name === "Dually" ? "text-mint" : ""}`}>{step.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.body}</p>
            {i < flow.length - 1 && (
              <>
                <ArrowRight size={16} className="absolute top-6 right-5 hidden text-faint md:block" aria-hidden="true" />
                <ArrowDown size={16} className="absolute top-6 right-5 text-faint md:hidden" aria-hidden="true" />
              </>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-5 max-w-3xl leading-relaxed text-muted">
        The taps belong to Dually alone. If you quit it, or it crashes, macOS removes them and every app has its own sound
        back right away.
      </p>

      <div className="mt-16 grid gap-10 lg:grid-cols-[12rem_1fr] lg:gap-12">
        <h3 className="eyebrow lg:pt-1">Spec sheet</h3>
        <div>
          <dl className="grid border-t border-line sm:grid-cols-2">
            {specs.map(([term, value], i) => (
              <div key={term} className={`grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-3.5 ${i % 2 === 0 ? "sm:pr-8" : "sm:border-l sm:pl-8"}`}>
                <dt className="font-mono text-[12px] tracking-wide text-muted uppercase">{term}</dt>
                <dd className="text-[15px]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[13px] leading-relaxed text-muted">
            ¹ Measured on 4 December 2026 on a MacBook Air (M5) with macOS 26.6.2, release build.
            {isPublic(release) && (
              <>
                {" "}
                Method and more figures in{" "}
                <a className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-mint" href={`${repoLinks.repo}/blob/main/docs/PERFORMANCE.md`}>
                  Performance
                </a>
                .
              </>
            )}
            <br />² The Intel build compiles and passes its tests, but hasn’t run on an Intel Mac yet.
          </p>
        </div>
      </div>
    </Section>
  );
}
