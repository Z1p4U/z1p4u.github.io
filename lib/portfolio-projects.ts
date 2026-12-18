import type { PortfolioProject } from "@/constants/types";
import { fallbackProjects, getFallbackProject } from "@/lib/portfolio-data";

const pinnedFirst = [
  "iku-team",
  "myat-taw-win",
  "city-hospital-mandalay",
  "power-nine-group",
  "zay-yar-lin-photography",
  "india-myanmar-chamber-of-commerce",
  "asia-beauty-paradise",
  "royal-shambella",
];

const pinnedLast = [
  "omuk-myanmar",
  // Keep projects without a working public destination after the live sites.
  "nawaratt",
  "pan-khone-taw-restaurant",
  "digital-link",
  "golden-eugenia-myanmar",
  "quan-zhu-fuan",
  "royal-immigrate",
  "eika-marine",
];

function getProjectSortRank(project: PortfolioProject) {
  const lastIndex = pinnedLast.indexOf(project.slug);

  if (lastIndex >= 0) return 100 + lastIndex;

  const firstIndex = pinnedFirst.indexOf(project.slug);

  if (firstIndex >= 0) return firstIndex;
  if (project.tech_stack.includes("WordPress CMS")) return 20;
  if (
    project.tech_stack.some((tech) =>
      ["React", "Next.js", "React Native", "Redux"].includes(tech),
    )
  ) {
    return 40;
  }
  if (project.tech_stack.includes("HTML")) return 60;

  return project.sort_order ?? 80;
}

const publicProjects = fallbackProjects.filter(
  (project) => project.is_published !== false,
);
// Keep the original order for homepage features, filters and static routes.
export const projectCategories = [
  ...new Set(publicProjects.map((project) => project.category).filter(Boolean)),
];
const orderedProjects = [...publicProjects].sort(
  (a, b) => getProjectSortRank(a) - getProjectSortRank(b),
);
const featuredProjects = publicProjects.filter(
  (project) => project.is_featured,
);
const projectSlugs = publicProjects.map((project) => project.slug);

export function getPortfolioProjects(): PortfolioProject[] {
  return orderedProjects;
}

export function getFeaturedPortfolioProjects(): PortfolioProject[] {
  return featuredProjects;
}

export function getPortfolioProjectSlugs(): string[] {
  return projectSlugs;
}

export function getPortfolioProjectBySlug(
  slug: string,
): PortfolioProject | null {
  const project = getFallbackProject(slug);

  if (!project || project.is_published === false) return null;

  return {
    ...project,
    detail_sections: [...(project.detail_sections ?? [])]
      .filter((section) => section.is_published !== false)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
  };
}
