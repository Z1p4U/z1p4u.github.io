import type { MetadataRoute } from "next";
import { navLinks } from "@/constants/site";
import { getPortfolioProjectSlugs } from "@/lib/portfolio-projects";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...navLinks.map(({ href }) => href),
    "/pricing",
    "/credits",
    ...getPortfolioProjectSlugs().map((slug) => `/project/${slug}`),
  ];

  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
