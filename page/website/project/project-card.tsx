import Image from "next/image";
import { Building2, ExternalLink, Github } from "lucide-react";
import { FaGooglePlay } from "react-icons/fa6";

import { ProjectLink } from "@/components/project-link";
import type { PortfolioProject } from "@/constants/types";
import { cn } from "@/lib/utils";

function ProjectPreview({
  image,
  title,
}: {
  image?: string | null;
  title: string;
}) {
  return (
    <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-xl border border-border/40 bg-background/60">
      {image ? (
        <Image
          src={image}
          alt={`${title} website preview`}
          fill
          unoptimized
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-top transition duration-700 group-hover/card:scale-105"
        />
      ) : (
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_18%,rgba(124,58,237,0.35),transparent_34%),linear-gradient(135deg,rgba(15,23,42,0.88),rgba(8,7,11,0.96))]" />
          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="h-2 w-20 rounded-full bg-white/35" />
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary/70" />
              <span className="h-2 w-2 rounded-full bg-white/30" />
              <span className="h-2 w-2 rounded-full bg-white/20" />
            </div>
          </div>
          <div className="absolute inset-x-4 top-12 grid grid-cols-4 gap-2">
            <span className="col-span-2 h-14 rounded-lg bg-white/20" />
            <span className="col-span-2 h-14 rounded-lg bg-primary/25" />
            <span className="h-10 rounded-lg bg-white/15" />
            <span className="h-10 rounded-lg bg-white/25" />
            <span className="col-span-2 h-10 rounded-lg bg-black/30" />
          </div>
          <div className="absolute bottom-4 left-4 right-4 space-y-2">
            <span className="block h-2.5 w-2/3 rounded-full bg-white/35" />
            <span className="block h-2 w-1/2 rounded-full bg-white/20" />
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover/card:opacity-100" />
    </div>
  );
}

export function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <div
      className={cn(
        "relative h-full overflow-hidden rounded-2xl border border-border/50 bg-secondary/30 p-5 transition-all duration-500",
        project.project_url &&
          "group/card hover:border-primary/30 hover:bg-secondary/40 hover:shadow-[0_24px_70px_rgba(0,0,0,0.28)]",
      )}
    >
      <span className="pointer-events-none absolute inset-0 opacity-0 blur-2xl transition-opacity duration-700 group-hover/card:opacity-100 bg-[radial-gradient(circle_at_50%_0%,rgba(124,58,237,0.28),transparent_42%)]" />
      <div className="relative z-10 flex h-full flex-col">
        <ProjectLink project={project} className="block">
          <ProjectPreview image={project.image_url} title={project.title} />
        </ProjectLink>
        <div className="flex items-start justify-between mb-4 gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-primary px-3 py-1 rounded-full bg-primary/10">
              {project.category}
            </span>
            {project.source ? (
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-border/40 bg-background/45 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors group-hover/card:border-primary/25 group-hover/card:text-foreground">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                <span className="truncate">{project.source}</span>
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={project.repository_url ?? "https://github.com/Z1p4U"}
              target="_blank"
              rel="noreferrer"
              aria-label={`View ${project.title} code`}
              className="p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
            >
              <Github className="w-4 h-4" />
            </a>
            {project.project_url ? (
              <ProjectLink
                project={project}
                className="p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
              >
                {project.linkKind === "android" ? (
                  <FaGooglePlay className="w-4 h-4" />
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
              </ProjectLink>
            ) : null}
          </div>
        </div>

        <ProjectLink project={project} className="block">
          <h3 className="text-lg font-bold text-foreground group-hover/card:text-primary transition-colors mb-2">
            {project.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-5">
            {project.description}
          </p>
        </ProjectLink>

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {project.tech_stack.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 text-xs font-mono rounded-full bg-muted text-muted-foreground border border-border/30"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
