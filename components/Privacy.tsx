import type { ReleaseState } from "@/lib/release-parse";
import { isPublic } from "@/lib/cta";
import { repoLinks } from "@/lib/site";
import { Section } from "./ui";

const points = [
  { title: "No network code", body: "Dually has no analytics, no account and no update check. It doesn’t connect to the internet at all." },
  {
    title: "One permission, for one reason",
    body: "macOS requires System Audio Recording for any app that reads another app’s sound. Dually needs it to pass each app’s sound through its own processing.",
  },
  { title: "Nothing is recorded", body: "Audio stays in memory for the length of one audio buffer, a few milliseconds, and is never saved. There’s no recording feature." },
  { title: "Your microphone stays closed", body: "Dually never opens a microphone. To spot calls it only checks whether another app is using one." },
  {
    title: "The purple indicator",
    body: "While Dually is adjusting an app, macOS shows its recording indicator in the menu bar. With nothing adjusted, it’s off.",
  },
  { title: "Settings stay local", body: "Everything Dually remembers is in one folder on your Mac, and Settings can remove it all when you uninstall." },
];

export function Privacy({ release }: { release: ReleaseState }) {
  return (
    <Section
      id="privacy"
      channel="08"
      label="Privacy"
      title="Your audio stays on your Mac."
      intro={
        <>
          Dually changes other apps’ sound, so it’s fair to ask what it can hear. The short answer: it hears what it
          adjusts, and only while it adjusts it.
          {isPublic(release) && (
            <>
              {" "}
              The details are in{" "}
              <a className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-mint" href={repoLinks.permissions}>
                Permissions
              </a>
              .
            </>
          )}
        </>
      }
    >
      <ul className="grid gap-x-12 border-t border-line sm:grid-cols-2 lg:ml-[15rem] lg:grid-cols-3">
        {points.map((p) => (
          <li key={p.title} className="border-b border-line py-6">
            <h3 className="font-semibold tracking-tight">{p.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted lg:ml-[15rem]">
        This website sets no cookies. It counts page views with Vercel Web Analytics and measures how fast pages load
        with Vercel Speed Insights. Neither stores personal data or can follow you across days or other sites.
      </p>
    </Section>
  );
}
