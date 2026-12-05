import type { ReleaseState } from "@/lib/release-parse";
import { ctas, isPublic } from "@/lib/cta";
import { repoLinks, site, supportUrl } from "@/lib/site";
import { DuallyIcon } from "./DuallyIcon";
import { ButtonLink } from "./ui";

export function Closing({ release }: { release: ReleaseState }) {
  const { primary, secondary } = ctas(release);
  return (
    <section aria-labelledby="closing-title" className="relative overflow-hidden border-t border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_22rem_at_50%_100%,rgb(13_107_133/0.22),transparent_70%)]"
      />
      <div className="reveal relative mx-auto max-w-6xl px-5 py-28 text-center sm:px-8 sm:py-36">
        <DuallyIcon size={72} className="mx-auto drop-shadow-[0_12px_30px_rgb(13_107_133/0.45)]" />
        <h2 id="closing-title" className="mx-auto mt-8 max-w-3xl text-[clamp(2.4rem,6vw,4.6rem)] leading-[1] font-semibold tracking-[-0.045em] text-balance">
          Decide what you hear.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted text-pretty">
          Your Mac plays a lot of sound at once. Dually lets each app have its own say, and you the final one.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href={primary.href} icon={primary.icon}>
            {primary.label}
          </ButtonLink>
          <ButtonLink href={secondary.href} icon={secondary.icon} variant="secondary">
            {secondary.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function Footer({ release }: { release: ReleaseState }) {
  const project = isPublic(release)
    ? [
        { href: repoLinks.repo, label: "GitHub" },
        { href: repoLinks.releases, label: "Releases" },
        { href: repoLinks.docs, label: "Documentation" },
        { href: repoLinks.changelog, label: "Changelog" },
        { href: repoLinks.issues, label: "Report an issue" },
        { href: repoLinks.security, label: "Security policy" },
        { href: supportUrl, label: "Support Dually" },
      ]
    : [{ href: supportUrl, label: "Support Dually" }];
  const page = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#privacy", label: "Privacy" },
    { href: "#install", label: "Get Dually" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 font-semibold tracking-tight">
            <DuallyIcon size={24} /> Dually
          </p>
          <p className="mt-3 text-sm text-muted">{site.tagline}</p>
          <p className="mt-6 max-w-sm text-[13px] leading-relaxed text-faint">
            Dually is an independent project. Other products also use the name Dually; this project isn’t affiliated with
            them. Mac and macOS are trademarks of Apple Inc. This website sets no cookies and measures visits and loading speed anonymously.
          </p>
        </div>
        <nav aria-label="On this page">
          <p className="eyebrow">On this page</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {page.map((l) => (
              <li key={l.href}>
                <a className="text-muted transition-colors hover:text-fg" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {project.length > 0 && (
          <nav aria-label="Project">
            <p className="eyebrow">Project</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {project.map((l) => (
                <li key={l.href}>
                  <a className="text-muted transition-colors hover:text-fg" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 border-t border-line px-5 py-6 font-mono text-[11px] text-faint sm:px-8">
        <span>© 2026 The Dually contributors</span>
        <span>Made for the Mac</span>
      </div>
    </footer>
  );
}
