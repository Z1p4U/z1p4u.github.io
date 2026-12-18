"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ProjectDetailView } from "@/page/website/project/detail-page";
import { getPortfolioProjectBySlug } from "@/lib/portfolio-projects";

export function ProjectDetailByQuery() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";
  const project = slug ? getPortfolioProjectBySlug(slug) : null;

  if (!project) {
    return (
      <div
        data-reveal
        className="relative z-10 flex min-h-screen items-center justify-center px-6 text-center"
      >
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.24em] text-primary">
            Project Detail
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            {slug ? "Project not found" : "Missing project slug"}
          </h1>
          <Link
            href="/project"
            className="site-text-link mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-violet-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return <ProjectDetailView key={slug} project={project} />;
}
