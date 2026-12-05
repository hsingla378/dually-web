# dually-web

The website for [Dually](https://github.com/hsingla378/dually), a macOS menu bar app for per-app
volume, audio routing, EQ and anti-ducking.

The production site, https://getdually.vercel.app, is public and open to search engines. Preview
deployments stay behind Vercel Authentication and are never indexed.

## Stack

- Next.js 16.5 (App Router, Cache Components), React 19.3, TypeScript
- Tailwind CSS 4.3, lucide-react icons, system fonts (no webfonts)
- Vercel Web Analytics (`@vercel/analytics`) for page views and Vercel Speed Insights
  (`@vercel/speed-insights`) for loading speed (Web Vitals); no cookies
- No database, authentication or third-party scripts

Two client components carry the interactive demos (`Mixer`, `CallDemo`); everything else is
rendered on the server. Both demos are simulations: they play no sound and don't touch the
visitor's Mac.

## Development

Requires Node.js 22.18 or later (the unit tests run TypeScript directly with Node's type stripping).

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # release parser and volume-curve tests
npm run lint
npm run typecheck
npm run build && npm start
```

## Environment variables

All optional. See `.env.example`.

| Variable | Default | Effect |
|---|---|---|
| `SITE_INDEXING` | unset | `on` allows indexing: `robots.txt` allows crawling, the `noindex` meta tag goes away, and the sitemap is linked. Anything else blocks indexing. |
| `GITHUB_TOKEN` | unset | Raises GitHub's API rate limit for the release lookup. Use a fine-grained token with **Public repositories (read-only)** and nothing else. It is only read on the server. |
| `VERCEL_PROJECT_PRODUCTION_URL` | set by Vercel | The production domain, used for the canonical URL, sitemap and social image URLs. Locally the site uses `http://localhost:3000`. |

## How the download button works

Nothing about releases is hard-coded. `lib/release.ts` asks GitHub's public REST API about
`hsingla378/dually` on the server, and `lib/release-parse.ts` decides what the page offers:

| GitHub says | The page shows |
|---|---|
| A non-draft release with a `.dmg` asset (pre-releases count) | **Download for Mac**, version, size, ZIP, checksums, release notes |
| Public repository, no such release | **View on GitHub** and build-from-source steps |
| Repository private or missing | No GitHub links at all, "Release status" |
| Lookup failed | No download claims; retried after a minute |

Successful answers are cached for an hour, failures for a minute. Asset URLs must point at the
repository's own release downloads, or they are ignored. Anonymous requests can't see private
repositories, so private release artifacts are never linked or proxied.

## Content rules

- The Dually app and its docs (`FEATURES.md`, `KNOWN_LIMITATIONS.md`, `PERFORMANCE.md`) are the
  source of truth. Don't describe planned features as available, and keep numbers in step with
  the docs.
- Screenshots in `assets/screens/` come from Dually's `--render-ui` sample (generic apps and
  devices), never from a real session.
- No testimonials, download counts, ratings, logos of other companies, prices or newsletter forms.
- The one support link is Buy Me a Coffee (`supportUrl` in `lib/site.ts`): a plain link in the
  Support section, the FAQ and the footer. No widget, script, popup or reminder.
- The only measurement is Vercel's: Web Analytics counts page views and Speed Insights records
  loading speed (Web Vitals), both without cookies or personal data and served from the site's own
  domain. Speed Insights uses the free tier; its extra metrics need Vercel Pro. If tracking ever
  changes, update the privacy line in `components/Privacy.tsx` and the footer in the same change.

## Layout

```
app/          page, layout and metadata, icons, Open Graph image, robots, sitemap
components/   page sections; Mixer and CallDemo are the interactive demos
lib/          site facts and links, release lookup and parser, volume curve (port of VolumeTaper.swift)
assets/       screenshots of the real app
```

## Deployment

Hosted on Vercel (Hobby), connected to this repository: pushes to `main` deploy to production,
other branches get preview deployments.

Project settings:

- Framework preset: Next.js, default build command, Node.js default
- Deployment Protection: **Vercel Authentication** with **Standard Protection**. The production
  domain is public; preview and per-deployment URLs need a Vercel sign-in. To make the whole site
  private again, switch to **All Deployments** (also included on Hobby): Standard Protection alone
  never hides the production domain.
- Environment variables: `SITE_INDEXING=on` for **Production only**, so previews keep the
  `noindex` tag and the crawl block

### Search indexing

Production has been indexable since 5 Dec 2026. To hide the site from search engines again, remove
`SITE_INDEXING` from Production and redeploy: `robots.txt` blocks crawling and every page gets
`noindex` again. Pages that are already listed drop out the next time a crawler visits.

## Licence

The website's code is released under the [MIT License](LICENSE).
