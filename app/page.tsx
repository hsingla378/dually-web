import { Faq } from "@/components/Faq";
import { Calls, Control, Equalizer, Routing, Volume } from "@/components/Features";
import { Closing, Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Install } from "@/components/Install";
import { Nav } from "@/components/Nav";
import { Privacy } from "@/components/Privacy";
import { Story } from "@/components/Story";
import { Support } from "@/components/Support";
import { getRelease } from "@/lib/release";
import { baseUrl, repoUrl, site } from "@/lib/site";

export default async function Home() {
  const release = await getRelease();

  // Structured data with verified facts only: no price, rating or review count.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    description: site.description,
    url: baseUrl,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "macOS 14.2 or later",
    ...(release.kind === "release" || release.kind === "no-release" ? { sameAs: repoUrl } : {}),
    ...(release.kind === "release"
      ? { softwareVersion: release.version, downloadUrl: release.dmg.url, releaseNotes: release.pageUrl, datePublished: release.publishedAt }
      : {}),
  };

  return (
    <>
      <Nav release={release} />
      <main id="main">
        <Hero release={release} />
        <Story />
        <Calls />
        <Volume />
        <Routing />
        <Equalizer />
        <Control />
        <HowItWorks release={release} />
        <Privacy release={release} />
        <Install release={release} />
        <Faq release={release} />
        <Support />
        <Closing release={release} />
      </main>
      <Footer release={release} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
