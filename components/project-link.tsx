import type { HTMLAttributes } from "react";
import type { PortfolioProject } from "@/constants/types";

type ProjectLinkProps = HTMLAttributes<HTMLElement> & {
  project: PortfolioProject;
};

export function ProjectLink({ project, ...props }: ProjectLinkProps) {
  if (!project.project_url) return <div {...props} />;

  const label =
    project.linkKind === "android"
      ? `Open ${project.title} on Google Play`
      : `Visit ${project.title}`;

  return (
    <a
      {...props}
      href={project.project_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens in a new tab)`}
    />
  );
}
