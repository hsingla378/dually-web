import { test } from "node:test";
import assert from "node:assert/strict";
import { formatSize, parseReleases } from "./release-parse.ts";

const repo = "https://github.com/hsingla378/dually";

function release(overrides: Record<string, unknown> = {}) {
  return {
    tag_name: "v0.1.0",
    draft: false,
    prerelease: true,
    published_at: "2026-12-10T10:00:00Z",
    html_url: `${repo}/releases/tag/v0.1.0`,
    assets: [
      { name: "Dually-0.1.0.dmg", size: 4_227_483, browser_download_url: `${repo}/releases/download/v0.1.0/Dually-0.1.0.dmg` },
      { name: "Dually-0.1.0.zip", size: 3_339_484, browser_download_url: `${repo}/releases/download/v0.1.0/Dually-0.1.0.zip` },
      { name: "SHA256SUMS", size: 180, browser_download_url: `${repo}/releases/download/v0.1.0/SHA256SUMS` },
    ],
    ...overrides,
  };
}

test("a published pre-release with a DMG is offered (GitHub's /latest would skip it)", () => {
  const state = parseReleases(repo, [release()]);
  assert.equal(state.kind, "release");
  if (state.kind !== "release") return;
  assert.equal(state.version, "0.1.0");
  assert.equal(state.prerelease, true);
  assert.equal(state.dmg.name, "Dually-0.1.0.dmg");
  assert.equal(state.zip?.name, "Dually-0.1.0.zip");
  assert.equal(state.checksums?.name, "SHA256SUMS");
});

test("drafts never count, even when they are newer", () => {
  const draft = release({ tag_name: "v0.2.0", draft: true, published_at: "2026-12-20T10:00:00Z" });
  const state = parseReleases(repo, [draft, release()]);
  assert.equal(state.kind === "release" && state.version, "0.1.0");
});

test("the newest release by publish date wins, whatever the API order", () => {
  const newer = release({
    tag_name: "v0.2.0",
    published_at: "2027-01-05T10:00:00Z",
    html_url: `${repo}/releases/tag/v0.2.0`,
    assets: [{ name: "Dually-0.2.0.dmg", size: 5_000_000, browser_download_url: `${repo}/releases/download/v0.2.0/Dually-0.2.0.dmg` }],
  });
  const state = parseReleases(repo, [release(), newer]);
  assert.equal(state.kind === "release" && state.version, "0.2.0");
});

test("a release without a DMG is skipped for an older one that has one", () => {
  const noDmg = release({ tag_name: "v0.2.0", published_at: "2027-01-05T10:00:00Z", html_url: `${repo}/releases/tag/v0.2.0`, assets: [] });
  const state = parseReleases(repo, [noDmg, release()]);
  assert.equal(state.kind === "release" && state.version, "0.1.0");
});

test("a public repository with no usable release says so", () => {
  assert.deepEqual(parseReleases(repo, []), { kind: "no-release", repoUrl: repo });
  assert.deepEqual(parseReleases(repo, [release({ draft: true })]), { kind: "no-release", repoUrl: repo });
});

test("download URLs outside this repository's releases are refused", () => {
  const hostile = release({
    assets: [{ name: "Dually-0.1.0.dmg", size: 1000, browser_download_url: "https://evil.example/Dually-0.1.0.dmg" }],
  });
  assert.equal(parseReleases(repo, [hostile]).kind, "no-release");
  const script = release({ html_url: "javascript:alert(1)" });
  assert.equal(parseReleases(repo, [script]).kind, "no-release");
});

test("odd tags and malformed payloads don't crash", () => {
  assert.equal(parseReleases(repo, [release({ tag_name: "nightly" })]).kind, "no-release");
  assert.equal(parseReleases(repo, { message: "API rate limit exceeded" }).kind, "unknown");
  assert.equal(parseReleases(repo, [null, 3, "x"]).kind, "no-release");
});

test("sizes read like Finder's", () => {
  assert.equal(formatSize(4_227_483), "4.2 MB");
  assert.equal(formatSize(180), "1 KB");
});
