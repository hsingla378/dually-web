import type { ReleaseState } from "./release-parse";
import { formatSize } from "./release-parse";
import { repoLinks } from "./site";

export type Cta = { href: string; label: string; icon: "download" | "github" | "arrow" };

/**
 * The page's main actions for the current release state. "Download" appears only when a published
 * release with a DMG exists; otherwise the honest next step is the source code or the status.
 */
export function ctas(release: ReleaseState): { primary: Cta; secondary: Cta; nav: Cta; meta: string } {
  switch (release.kind) {
    case "release":
      return {
        primary: { href: release.dmg.url, label: "Download for Mac", icon: "download" },
        secondary: { href: repoLinks.repo, label: "View on GitHub", icon: "github" },
        nav: { href: release.dmg.url, label: "Download", icon: "download" },
        meta: `Version ${release.version}${release.prerelease ? " (pre-release)" : ""} · ${formatSize(release.dmg.size)} · macOS 14.2 or later`,
      };
    case "no-release":
      return {
        primary: { href: repoLinks.repo, label: "View on GitHub", icon: "github" },
        secondary: { href: "#install", label: "Build from source", icon: "arrow" },
        nav: { href: repoLinks.repo, label: "GitHub", icon: "github" },
        meta: "No release yet · macOS 14.2 or later · Apple silicon and Intel",
      };
    default:
      return {
        primary: { href: "#install", label: "Release status", icon: "arrow" },
        secondary: { href: "#how-it-works", label: "How it works", icon: "arrow" },
        nav: { href: "#install", label: "Status", icon: "arrow" },
        meta: "In development · macOS 14.2 or later · Apple silicon and Intel",
      };
  }
}

/** Whether GitHub links can be shown: only when the repository is publicly visible. */
export const isPublic = (release: ReleaseState) => release.kind === "release" || release.kind === "no-release";
