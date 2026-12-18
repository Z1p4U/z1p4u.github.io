import { fallbackProfile as profile } from "@/lib/portfolio-data";
import { siteUrl } from "@/lib/seo";

const person = {
  "@type": "Person",
  "@id": `${siteUrl}/about#person`,
  name: profile.name,
  jobTitle: profile.headline,
  url: `${siteUrl}/about`,
  image: `${siteUrl}/assets/portrait.webp`,
  sameAs: [profile.github_url],
};

export function PortfolioSchema({ type }: { type: "WebSite" | "ProfilePage" }) {
  const data =
    type === "WebSite"
      ? {
          name: `${profile.name} Portfolio`,
          url: `${siteUrl}/`,
          author: person,
        }
      : { url: person.url, mainEntity: person };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": type,
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
