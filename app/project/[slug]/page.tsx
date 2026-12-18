import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

import { ProjectDetailView } from "@/page/website/project/detail-page";
import {
  getPortfolioProjectBySlug,
  getPortfolioProjectSlugs,
} from "@/lib/portfolio-projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPortfolioProjectSlugs().map((slug) => ({ slug }));
}

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

async function resolveProject({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getPortfolioProjectBySlug(slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata(props: ProjectPageProps) {
  const project = await resolveProject(props);
  return pageMetadata(
    `/project/${project.slug}`,
    `${project.title} | Thant Zin Htet`,
    `${project.title} — ${project.description}`,
    project.image_url,
  );
}

export default async function ProjectDetailPage(props: ProjectPageProps) {
  const project = await resolveProject(props);

  return <ProjectDetailView project={project} />;
}
