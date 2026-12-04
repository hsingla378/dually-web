import type { ReleaseState } from "@/lib/release-parse";
import { ctas, isPublic } from "@/lib/cta";
import { repoLinks } from "@/lib/site";
import { DuallyIcon } from "./DuallyIcon";
import { MobileMenu } from "./MobileMenu";
import { ButtonLink, GitHubMark } from "./ui";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function Nav({ release }: { release: ReleaseState }) {
  const { nav } = ctas(release);
  const github = isPublic(release) && nav.icon !== "github";
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/75 backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight">
          <DuallyIcon size={24} />
          Dually
        </a>
        <ul className="ml-4 hidden items-center gap-6 text-sm text-muted md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded transition-colors hover:text-fg">
                {l.label}
              </a>
            </li>
          ))}
          {github && (
            <li>
              <a href={repoLinks.repo} className="rounded transition-colors hover:text-fg">
                GitHub
              </a>
            </li>
          )}
        </ul>
        <div className="ml-auto flex items-center gap-2">
          <ButtonLink href={nav.href} icon={nav.icon} variant="secondary" className="!min-h-9 !px-4 text-sm">
            {nav.label}
          </ButtonLink>
          {/* Small screens: the same links in a disclosure. */}
          <MobileMenu>
            <ul className="absolute top-12 right-0 w-48 rounded-xl border border-line-2 bg-panel p-2 text-[15px] shadow-2xl">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="block rounded-lg px-3 py-2.5 hover:bg-white/[0.06]">
                    {l.label}
                  </a>
                </li>
              ))}
              {isPublic(release) && (
                <li>
                  <a href={repoLinks.repo} className="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/[0.06]">
                    <GitHubMark size={15} aria-hidden="true" /> GitHub
                  </a>
                </li>
              )}
            </ul>
          </MobileMenu>
        </div>
      </nav>
    </header>
  );
}
