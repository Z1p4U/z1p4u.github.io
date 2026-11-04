import { notFound } from "next/navigation";

import { ProjectDetailView } from "@/page/website/project/detail-page";
import {
  getPortfolioProjectBySlug,
  getPortfolioProjectSlugs,
} from "@/lib/portfolio-projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPortfolioProjectSlugs().map((slug) => ({ slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getPortfolioProjectBySlug(slug);

  if (!project) notFound();

  return <ProjectDetailView project={project} />;
}
