import type { ReleaseState } from "@/lib/release-parse";
import { ctas } from "@/lib/cta";
import { Mixer } from "./Mixer";
import { ButtonLink } from "./ui";

export function Hero({ release }: { release: ReleaseState }) {
  const { primary, secondary, meta } = ctas(release);
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* One quiet wash of the icon's teal behind the panel. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(42rem_28rem_at_78%_42%,rgb(13_107_133/0.20),transparent_70%),radial-gradient(30rem_20rem_at_90%_10%,rgb(43_41_107/0.25),transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:items-start px-5 pt-14 pb-20 sm:px-8 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pt-24 lg:pb-28">
        <div className="motion-safe:animate-rise lg:pt-16">
          <p className="eyebrow flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
            Menu bar app for macOS · early development
          </p>
          <h1 id="hero-title" className="mt-6 text-[clamp(3.1rem,8.2vw,6.4rem)] leading-[0.94] font-semibold tracking-[-0.05em]">
            Every sound.
            <br />
            <span className="text-mint">Independently.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted text-pretty sm:text-xl">
            Dually gives every app on your Mac its own volume, output and EQ, and stops calls from turning the rest of
            your audio down. You decide what you hear, how loud it is, and where it plays.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href={primary.href} icon={primary.icon}>
              {primary.label}
            </ButtonLink>
            <ButtonLink href={secondary.href} icon={secondary.icon} variant="secondary">
              {secondary.label}
            </ButtonLink>
          </div>
          <p className="mt-6 font-mono text-[12px] tracking-wide text-muted">{meta}</p>
        </div>

        <div className="flex flex-col items-center lg:items-end">
          <Mixer />
          <p className="mt-4 max-w-[400px] text-center font-mono text-[11.5px] leading-relaxed text-muted lg:text-right">
            Interactive simulation with sample apps. Try the sliders and options; it doesn’t touch your Mac’s sound.
          </p>
        </div>
      </div>
    </section>
  );
}
