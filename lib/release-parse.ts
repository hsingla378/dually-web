// Turns GitHub's REST responses into the release state the page renders. Pure, so it is unit-tested
// without the network (lib/release-parse.test.ts). The fetching lives in lib/release.ts.

export type Asset = { name: string; url: string; size: number };

export type ReleaseState =
  /** The repository isn't publicly visible (GitHub answers 404 to anonymous requests). */
  | { kind: "private" }
  /** The repository is public but has no published release with a DMG yet. */
  | { kind: "no-release"; repoUrl: string }
  | {
      kind: "release";
      repoUrl: string;
      version: string;
      prerelease: boolean;
      publishedAt: string;
      pageUrl: string;
      dmg: Asset;
      zip?: Asset;
      checksums?: Asset;
    }
  /** GitHub couldn't be reached or answered unexpectedly. Rendered without download claims. */
  | { kind: "unknown" };

type GitHubAsset = { name?: unknown; size?: unknown; browser_download_url?: unknown };
type GitHubRelease = {
  tag_name?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  html_url?: unknown;
  assets?: unknown;
};

const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/**
 * Picks the newest published release that has a DMG. Pre-releases count: Dually's 0.x builds are
 * marked as pre-releases, and GitHub's /releases/latest endpoint skips those. Drafts never count.
 * Every URL must point into this repository's releases, because it ends up in an href.
 */
export function parseReleases(repoUrl: string, json: unknown): ReleaseState {
  if (!Array.isArray(json)) return { kind: "unknown" };
  const downloads = `${repoUrl}/releases/download/`;
  const pages = `${repoUrl}/releases/tag/`;

  const candidates = (json as GitHubRelease[])
    .filter((r) => r && r.draft !== true && typeof r.published_at === "string")
    .sort((a, b) => Date.parse(b.published_at as string) - Date.parse(a.published_at as string));

  for (const release of candidates) {
    const version = typeof release.tag_name === "string" ? release.tag_name.replace(/^v/, "") : "";
    const pageUrl = typeof release.html_url === "string" ? release.html_url : "";
    if (!VERSION.test(version) || !pageUrl.startsWith(pages)) continue;

    const assets = (Array.isArray(release.assets) ? (release.assets as GitHubAsset[]) : [])
      .map((a) => ({ name: a?.name, url: a?.browser_download_url, size: a?.size }))
      .filter(
        (a): a is Asset =>
          typeof a.name === "string" &&
          typeof a.url === "string" &&
          a.url.startsWith(downloads) &&
          typeof a.size === "number" &&
          a.size > 0,
      );
    const dmg = assets.find((a) => a.name.endsWith(".dmg"));
    if (!dmg) continue;

    return {
      kind: "release",
      repoUrl,
      version,
      prerelease: release.prerelease === true,
      publishedAt: release.published_at as string,
      pageUrl,
      dmg,
      zip: assets.find((a) => a.name.endsWith(".zip")),
      checksums: assets.find((a) => a.name === "SHA256SUMS"),
    };
  }
  return { kind: "no-release", repoUrl };
}

/** "4.2 MB", in the decimal units macOS's Finder uses. */
export function formatSize(bytes: number): string {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}
