// Facts and settings the whole site uses. Product facts here must match the Dually repository's
// docs (FEATURES.md, KNOWN_LIMITATIONS.md, PERFORMANCE.md): the app is the source of truth.

export const site = {
  name: "Dually",
  tagline: "Every sound. Independently.",
  description:
    "Dually is a macOS menu bar app that gives every app its own volume, output and EQ, and stops calls from turning the rest of your audio down.",
  repo: { owner: "hsingla378", name: "dually" },
  minMacOS: "14.2",
} as const;

export const repoUrl = `https://github.com/${site.repo.owner}/${site.repo.name}`;

/** Links into the repository. Only rendered when GitHub reports the repository as public. */
export const repoLinks = {
  repo: repoUrl,
  releases: `${repoUrl}/releases`,
  docs: `${repoUrl}/tree/main/docs`,
  installation: `${repoUrl}/blob/main/docs/INSTALLATION.md`,
  features: `${repoUrl}/blob/main/docs/FEATURES.md`,
  limitations: `${repoUrl}/blob/main/docs/KNOWN_LIMITATIONS.md`,
  permissions: `${repoUrl}/blob/main/docs/PERMISSIONS.md`,
  changelog: `${repoUrl}/blob/main/CHANGELOG.md`,
  issues: `${repoUrl}/issues/new/choose`,
  security: `${repoUrl}/security/policy`,
};

/** Dually's optional support page. A plain link: no Buy Me a Coffee widget, script or tracking. */
export const supportUrl = "https://buymeacoffee.com/himanshusingla";

/**
 * The deployed origin, used for canonical URLs, the sitemap and social images. On Vercel it is the
 * project's production domain (a *.vercel.app name until a custom domain exists); locally, localhost.
 * Never a placeholder domain.
 */
export const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/**
 * Search engines may index the site only when SITE_INDEXING=on. Leave it off until the public
 * launch is approved: the site is a development preview behind Vercel Authentication.
 */
export const indexable = process.env.SITE_INDEXING === "on";
