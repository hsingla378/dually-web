import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import type { ReleaseState } from "@/lib/release-parse";
import { isPublic } from "@/lib/cta";
import { repoLinks, supportUrl } from "@/lib/site";
import { Section } from "./ui";

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-mint">
    {children}
  </a>
);

/** Questions and answers. Answers follow the app's verified status, not its plans. */
export function faqs(release: ReleaseState): { q: string; a: ReactNode }[] {
  const open = isPublic(release);
  return [
    {
      q: "What is Dually?",
      a: "A menu bar app for macOS that gives every app its own volume, output device and EQ, and keeps other audio at your level when a call starts. It’s in early development: everything described on this page is built, and real-world testing is under way.",
    },
    {
      q: "Why does my Mac lower other audio during calls?",
      a: "Many call apps turn on macOS’s voice processing, which cancels echo. While it runs, macOS lowers the sound of every other app, a behaviour known as ducking. On Dually’s test device the drop was 30 dB; others have reported around 15 to 20 dB on built-in speakers. Most call apps don’t offer a setting to stop it.",
    },
    {
      q: "Can I control each app's volume independently?",
      a: "Yes. Every app gets its own slider from 0 to 400 %, with mute, balance and mono, and Dually remembers each app’s settings. Boosts above 100 % go through a limiter so they don’t clip.",
    },
    {
      q: "Does Dually work with Teams, Zoom, WhatsApp and FaceTime?",
      a: (
        <>
          Dually doesn’t need support from each app: it treats any app using the microphone as a call and leaves that app
          alone. Anti-ducking has held the level through a simulated call on a test device, but checks with real FaceTime,
          Zoom, Teams and WhatsApp calls, and with two calls at once, haven’t been done yet.
          {open && (
            <>
              {" "}
              <A href={repoLinks.features}>Feature status</A> lists what has been verified and how.
            </>
          )}
        </>
      ),
    },
    {
      q: "Can I use different audio devices for different apps?",
      a: "Yes. Each app can follow the system output, stay on a preferred device that falls back when it disconnects, or play on up to four devices at once. AirPlay outputs haven’t been tested yet, and apps already playing to an aggregate or multi-output device can’t be processed.",
    },
    {
      q: "Which macOS versions are supported?",
      a: "macOS 14.2 Sonoma or later, the first version with the audio APIs Dually uses. So far it has been tested on macOS 26; reports from macOS 14 and 15 are very welcome.",
    },
    {
      q: "Does Dually support Apple silicon and Intel?",
      a: "It’s a universal app. Its automated tests pass on both architectures, but the app has only been used on Apple silicon Macs so far.",
    },
    {
      q: "Why does Dually need audio permissions?",
      a: "macOS requires the System Audio Recording permission for any app that reads another app’s sound. Dually uses it to pass each app’s sound through its own volume, EQ and routing. It doesn’t need microphone, screen recording or accessibility access.",
    },
    {
      q: "Does Dually record or upload my audio?",
      a: "No. Dually has no network code and no recording feature. Audio stays in memory for a few milliseconds while it’s processed and is never saved.",
    },
    {
      q: "Is Dually free?",
      a: (
        <>
          There’s no payment, account or licence key in Dually{open ? ", and its source code is on GitHub" : ""}. If you’d
          like to support its development, you can <A href={supportUrl}>buy me a coffee</A>; it’s optional and doesn’t
          unlock anything. How Dually will be offered in the long term hasn’t been decided.
        </>
      ),
    },
    {
      q: "How can I report bugs?",
      a: open ? (
        <>
          <A href={repoLinks.issues}>Open an issue on GitHub</A>. A diagnostics report (Settings → Diagnostics → Copy Report)
          helps most, especially from call apps and hardware that haven’t been tested yet. Security problems go through the{" "}
          <A href={repoLinks.security}>security policy</A> instead.
        </>
      ) : (
        "Bug reports will open on GitHub with the first public release. Dually’s Settings → Diagnostics → Copy Report gives the details a report needs."
      ),
    },
    {
      q: "Is the source code publicly available?",
      a: open ? (
        <>
          Yes, on <A href={repoLinks.repo}>GitHub</A>, with the build scripts, tests and documentation. See the repository for
          its licence terms.
        </>
      ) : (
        "Not yet. This page will link to it if it’s published."
      ),
    },
  ];
}

export function Faq({ release }: { release: ReleaseState }) {
  return (
    <Section id="faq" channel="10" label="FAQ" title="Questions, answered honestly.">
      <div className="divide-y divide-line border-y border-line lg:ml-[15rem]">
        {faqs(release).map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-medium tracking-tight transition-colors hover:text-mint">
              <h3>{item.q}</h3>
              <Plus size={18} className="shrink-0 text-muted transition-transform group-open:rotate-45" aria-hidden="true" />
            </summary>
            <div className="max-w-3xl pb-6 leading-relaxed text-muted">{item.a}</div>
          </details>
        ))}
      </div>
    </Section>
  );
}
