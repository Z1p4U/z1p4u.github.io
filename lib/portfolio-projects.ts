import type { PortfolioProject } from "@/constants/types";
import {
  fallbackProjects,
  getFallbackProject,
} from "@/lib/portfolio-data";

const publicProjects = fallbackProjects.filter(
  (project) => project.is_published !== false,
);
const featuredProjects = publicProjects.filter((project) => project.is_featured);
const projectSlugs = publicProjects.map((project) => project.slug);

export function getPortfolioProjects(): PortfolioProject[] {
  return publicProjects;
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
