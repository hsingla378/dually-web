import onboarding from "@/assets/screens/onboarding.png";
import { formatSize, type ReleaseState } from "@/lib/release-parse";
import { repoLinks, repoUrl } from "@/lib/site";
import { ButtonLink, Screenshot, Section } from "./ui";

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Gatekeeper({ release }: { release: "release" | "no-release" }) {
  return (
    <p className="rounded-xl border border-boost/25 bg-boost/[0.06] p-4 text-[15px] leading-relaxed text-fg">
      <strong className="font-semibold">
        {release === "release"
          ? "Releases aren’t signed with an Apple Developer ID or notarized yet."
          : "Copying your build to another Mac? It isn’t signed with an Apple Developer ID or notarized."}
      </strong>{" "}
      <span className="text-muted">
        {release === "release"
          ? "The first time you open a downloaded copy, macOS blocks it."
          : "macOS blocks it there the first time; on the Mac that built it, it opens normally."}{" "}
        Open it once, then go to System Settings → Privacy &amp; Security and click{" "}
        <span className="text-fg">Open Anyway</span> next to the message about Dually. You only do this once, and you
        don’t need to turn off Gatekeeper.
      </span>
    </p>
  );
}

function FirstLaunch() {
  return (
    <div className="grid items-start gap-8 md:grid-cols-[1fr_minmax(0,22rem)]">
      <ol className="space-y-4 text-[15px] leading-relaxed">
        {[
          "A slider icon appears in the menu bar and the welcome window opens.",
          "Click Ask macOS Now and allow System Audio Recording. Dually can’t change other apps’ sound without it.",
          "Play something. Apps appear in the panel as they make sound; drag a slider to change one.",
        ].map((step, i) => (
          <li key={step} className="grid grid-cols-[2rem_1fr]">
            <span className="font-mono text-[13px] text-mint">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-muted">{step}</span>
          </li>
        ))}
      </ol>
      <Screenshot src={onboarding} alt="Dually's welcome window with the Ask macOS Now button" caption="The welcome window." sizes="(min-width: 768px) 352px, 100vw" />
    </div>
  );
}

const requirements = ["macOS 14.2 (Sonoma) or later", "Apple silicon or Intel", "One permission: System Audio Recording", "Tested so far on macOS 26, Apple silicon"];

export function Install({ release }: { release: ReleaseState }) {
  const heading = {
    release: "Download Dually.",
    "no-release": "Build it today. Download it soon.",
    private: "Not released yet.",
    unknown: "Release details are unavailable.",
  }[release.kind];

  const intro = {
    release: "Downloads come from GitHub Releases. The DMG holds one universal app for Apple silicon and Intel Macs.",
    "no-release":
      "There’s no downloadable release yet. When the first one is published on GitHub, it appears here. Until then, you can build Dually yourself in about a minute with Apple’s free Command Line Tools.",
    private: "Dually is in early development, and there’s no public download yet.",
    unknown: "Release information couldn’t be loaded from GitHub just now. Please check back shortly.",
  }[release.kind];

  return (
    <Section id="install" channel="09" label="Get Dually" title={heading} intro={intro}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:ml-[15rem]">
        {release.kind === "release" && (
          <div className="rounded-2xl border border-line bg-ink-2 p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">{release.prerelease ? "Pre-release" : "Latest release"}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">Dually {release.version}</p>
                <p className="mt-1 text-muted">
                  {dateFormat.format(new Date(release.publishedAt))} · DMG, {formatSize(release.dmg.size)}
                </p>
              </div>
              <ButtonLink href={release.dmg.url} icon="download">
                Download for Mac
              </ButtonLink>
            </div>
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {release.zip && (
                <a className="underline decoration-white/30 underline-offset-4 hover:text-fg" href={release.zip.url}>
                  ZIP, {formatSize(release.zip.size)}
                </a>
              )}
              {release.checksums && (
                <a className="underline decoration-white/30 underline-offset-4 hover:text-fg" href={release.checksums.url}>
                  SHA256SUMS
                </a>
              )}
              <a className="underline decoration-white/30 underline-offset-4 hover:text-fg" href={release.pageUrl}>
                Release notes
              </a>
              <a className="underline decoration-white/30 underline-offset-4 hover:text-fg" href={repoLinks.installation}>
                Full instructions
              </a>
            </p>
          </div>
        )}

        {release.kind === "no-release" && (
          <div>
            <p className="eyebrow mb-3">Build from source</p>
            <pre tabIndex={0} aria-label="Commands to build Dually" className="overflow-x-auto rounded-xl border border-line bg-ink-2 p-5 font-mono text-[13px] leading-7 text-fg">
              <code>
                <span className="text-faint"># Once, if you don’t have Apple’s Command Line Tools</span>
                {"\n"}xcode-select --install{"\n\n"}
                git clone {repoUrl}.git && cd dually{"\n"}
                scripts/build-app.sh{"\n"}
                cp -R .build/app/Dually.app /Applications/ && open /Applications/Dually.app
              </code>
            </pre>
            <p className="mt-3 text-sm text-muted">
              A build made this way is for the Mac that built it. More options in{" "}
              <a className="text-fg underline decoration-white/30 underline-offset-4 hover:decoration-mint" href={repoLinks.installation}>
                Installation
              </a>
              .
            </p>
          </div>
        )}

        {(release.kind === "release" || release.kind === "no-release") && <Gatekeeper release={release.kind} />}

        <div>
          <p className="eyebrow mb-5">First launch</p>
          <FirstLaunch />
        </div>

        <div>
          <p className="eyebrow mb-3">Requirements</p>
          <ul className="flex flex-wrap gap-2">
            {requirements.map((r) => (
              <li key={r} className="rounded-full border border-line-2 px-3 py-1.5 text-sm text-muted">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
