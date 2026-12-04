import "server-only";
import { cacheLife } from "next/cache";
import { parseReleases, type ReleaseState } from "./release-parse";
import { repoUrl, site } from "./site";

const api = `https://api.github.com/repos/${site.repo.owner}/${site.repo.name}`;

/**
 * Dually's public release state, from GitHub's REST API.
 *
 * Only public data is read. Anonymous requests can't see a private repository, so a private repo
 * reads as `private` and the page links to nothing on GitHub. GITHUB_TOKEN is optional and only
 * raises the rate limit: give it no repository access at all (a fine-grained token with "Public
 * repositories (read-only)"), or a token that can read the private repo would publish its releases.
 *
 * Cached for an hour. A failed lookup is cached for a minute and renders without download claims.
 */
export async function getRelease(): Promise<ReleaseState> {
  "use cache";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "dually-web",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const repo = await fetch(api, { headers });
    if (repo.status === 404) {
      cacheLife("hours");
      return { kind: "private" };
    }
    if (!repo.ok) throw new Error(`GitHub answered ${repo.status}`);
    if ((await repo.json())?.private === true) {
      // Only possible with a token that can read the private repository: treat it as private.
      cacheLife("hours");
      return { kind: "private" };
    }

    const releases = await fetch(`${api}/releases?per_page=20`, { headers });
    if (!releases.ok) throw new Error(`GitHub answered ${releases.status}`);
    const state = parseReleases(repoUrl, await releases.json());
    if (state.kind === "unknown") cacheLife("minutes");
    else cacheLife("hours");
    return state;
  } catch (error) {
    console.error("Release lookup failed:", error instanceof Error ? error.message : error);
    cacheLife("minutes");
    return { kind: "unknown" };
  }
}
