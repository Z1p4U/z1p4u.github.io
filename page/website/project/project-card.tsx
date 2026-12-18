import Image from "next/image";
import { Building2, ArrowUpRight, Github, PanelsTopLeft } from "lucide-react";
import { FaGooglePlay } from "react-icons/fa6";

import { ProjectLink } from "@/components/project-link";
import type { PortfolioProject } from "@/constants/types";
import { cn } from "@/lib/utils";

export function ProjectCard({ project }: { project: PortfolioProject }) {
  const isApp = project.category === "Mobile Apps";
  const hasLink = Boolean(project.project_url);
  return (
    <article
      className={cn(
        "relative flex flex-col rounded-2xl border border-border/35 bg-secondary/30 p-4 sm:p-5",
        hasLink &&
          "group/card hover:border-violet-400/20 hover:bg-secondary/50 focus-within:border-violet-400/65",
      )}
    >
      <div
        className={cn(
          "relative aspect-[2/1] overflow-hidden rounded-xl border border-white/5 bg-background",
          isApp &&
            "bg-radial from-violet-800/50 to-secondary max-md:aspect-[5/4]",
        )}
      >
        {project.image_url ? (
          <Image
            src={project.image_url}
            alt={`${project.title} preview`}
            fill
            unoptimized
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain p-1 transition-transform duration-500 group-hover/card:scale-[1.015]"
          />
        ) : (
          <PanelsTopLeft
            aria-hidden
            className="absolute inset-0 m-auto size-16 text-violet-400/60"
          />
        )}
      </div>
      <div className="mt-5 mb-3 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-mono text-violet-300">{project.category}</span>
        {project.source && (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Building2 className="size-3.5" />
            {project.source}
          </span>
        )}
      </div>
      <h3 className="mb-2 text-xl font-semibold tracking-tight transition-colors group-hover/card:text-violet-300">
        {project.title}
      </h3>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
        {project.description}
      </p>
      <div className="mt-auto flex flex-wrap gap-2">
        {project.tech_stack.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-border/50 bg-muted px-3 py-1 font-mono text-xs text-[#b4b2c9]"
          >
            {tech}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-5 border-t border-border/60 pt-2 text-sm font-medium">
        {hasLink ? (
          <ProjectLink
            project={project}
            className="site-text-link inline-flex min-h-11 items-center gap-2 text-violet-300 after:absolute after:inset-0 after:rounded-2xl"
          >
            {project.linkKind === "android" ? (
              <>
                <FaGooglePlay />
                Google Play
              </>
            ) : (
              "Visit Website"
            )}
            <ArrowUpRight size={17} />
          </ProjectLink>
        ) : (
          <span className="py-3 text-muted-foreground">Preview only</span>
        )}
        {project.repository_url && (
          <a
            href={project.repository_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.title} code on GitHub`}
            className="site-text-link z-10 inline-flex min-h-11 items-center gap-2 px-3"
          >
            <Github size={16} /> Code
          </a>
        )}
      </div>
    </article>
  );
}
