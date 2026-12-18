"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import gsap from "gsap";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ProjectLink } from "@/components/project-link";
import { getFeaturedPortfolioProjects } from "@/lib/portfolio-projects";
import type { PortfolioProject } from "@/constants/types";

const previewThemes = [
  {
    accent: "#f97316",
    gradient:
      "radial-gradient(circle at 24% 18%, rgba(249, 115, 22, 0.72), transparent 34%), linear-gradient(135deg, #1f1308 0%, #3b1d0f 48%, #020617 100%)",
  },
  {
    accent: "#4ade80",
    gradient:
      "radial-gradient(circle at 22% 18%, rgba(74, 222, 128, 0.7), transparent 34%), linear-gradient(135deg, #0f172a 0%, #1f2937 48%, #020617 100%)",
  },
  {
    accent: "#f59e0b",
    gradient:
      "radial-gradient(circle at 75% 18%, rgba(245, 158, 11, 0.75), transparent 32%), linear-gradient(135deg, #211711 0%, #3f2d20 45%, #0c0a09 100%)",
  },
  {
    accent: "#38bdf8",
    gradient:
      "radial-gradient(circle at 28% 18%, rgba(56, 189, 248, 0.72), transparent 34%), linear-gradient(135deg, #082f49 0%, #0f172a 48%, #020617 100%)",
  },
];

function getProjectPreview(project: PortfolioProject, index: number) {
  const theme = previewThemes[index % previewThemes.length];

  return {
    ...theme,
    eyebrow: project.category,
    image: project.image_url,
  };
}

function isMobileProject(project: PortfolioProject) {
  return project.category === "Mobile Apps";
}

function getFloatingPreviewSize(project: PortfolioProject) {
  return isMobileProject(project)
    ? { width: 320, height: 660 }
    : { width: 430, height: 410 };
}

const previewMedia =
  "(min-width: 768px) and (hover: hover) and (prefers-reduced-motion: no-preference)";

export function FeaturedProjectsSection() {
  const featuredProjects = getFeaturedPortfolioProjects();
  const sectionRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewInnerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const previewXTo = useRef<((value: number) => void) | null>(null);
  const previewYTo = useRef<((value: number) => void) | null>(null);
  const cursorXTo = useRef<((value: number) => void) | null>(null);
  const cursorYTo = useRef<((value: number) => void) | null>(null);
  const innerXTo = useRef<((value: number) => void) | null>(null);
  const innerYTo = useRef<((value: number) => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [loadedPreviewImages, setLoadedPreviewImages] = useState<
    Record<string, boolean>
  >({});
  const activeProject = featuredProjects[activeIndex] ?? featuredProjects[0];
  const activePreview = getProjectPreview(activeProject, activeIndex);
  const activePreviewSize = getFloatingPreviewSize(activeProject);
  const activeIsMobile = isMobileProject(activeProject);
  const activePreviewImage = activePreview.image;
  const isActivePreviewImageLoaded =
    !activePreviewImage || loadedPreviewImages[activePreviewImage];

  const markPreviewImageLoaded = useCallback((src: string) => {
    setLoadedPreviewImages((current) =>
      current[src] ? current : { ...current, [src]: true },
    );
  }, []);

  useEffect(() => {
    let isMounted = true;

    featuredProjects.forEach((project) => {
      const src = project.image_url;
      if (!src) return;

      const image = new window.Image();
      image.onload = () => {
        if (isMounted) {
          markPreviewImageLoaded(src);
        }
      };
      image.src = src;
    });

    return () => {
      isMounted = false;
    };
  }, [featuredProjects, markPreviewImageLoaded]);

  useEffect(() => {
    const preview = previewRef.current;
    const cursor = cursorRef.current;
    const previewInner = previewInnerRef.current;
    if (!preview || !cursor || !previewInner) return;

    gsap.set(preview, {
      autoAlpha: 0,
      scale: 0.92,
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set(cursor, {
      autoAlpha: 0,
      scale: 0.25,
      xPercent: -50,
      yPercent: -50,
    });

    previewXTo.current = gsap.quickTo(preview, "x", {
      duration: 0.95,
      ease: "power4.out",
    });
    previewYTo.current = gsap.quickTo(preview, "y", {
      duration: 0.95,
      ease: "power4.out",
    });
    cursorXTo.current = gsap.quickTo(cursor, "x", {
      duration: 0.38,
      ease: "power3.out",
    });
    cursorYTo.current = gsap.quickTo(cursor, "y", {
      duration: 0.38,
      ease: "power3.out",
    });
    innerXTo.current = gsap.quickTo(previewInner, "x", {
      duration: 1.1,
      ease: "power4.out",
    });
    innerYTo.current = gsap.quickTo(previewInner, "y", {
      duration: 1.1,
      ease: "power4.out",
    });

    return () => {
      gsap.killTweensOf([preview, cursor, previewInner]);
    };
  }, []);

  const hideFloatingLayers = useCallback(() => setIsHovering(false), []);

  useEffect(() => {
    if (!isHovering) return;

    const media = window.matchMedia(previewMedia);
    media.addEventListener("change", hideFloatingLayers);
    window.addEventListener("scroll", hideFloatingLayers, { passive: true });
    window.addEventListener("resize", hideFloatingLayers);
    window.addEventListener("blur", hideFloatingLayers);
    document.addEventListener("visibilitychange", hideFloatingLayers);

    return () => {
      media.removeEventListener("change", hideFloatingLayers);
      window.removeEventListener("scroll", hideFloatingLayers);
      window.removeEventListener("resize", hideFloatingLayers);
      window.removeEventListener("blur", hideFloatingLayers);
      document.removeEventListener("visibilitychange", hideFloatingLayers);
    };
  }, [isHovering, hideFloatingLayers]);

  useEffect(() => {
    if (!previewRef.current || !cursorRef.current) return;

    const preview = gsap.to(previewRef.current, {
      autoAlpha: isHovering ? 1 : 0,
      scale: isHovering ? 1 : 0.94,
      duration: isHovering ? 0.42 : 0.32,
      ease: isHovering ? "power3.out" : "power2.out",
    });
    const cursor = gsap.to(cursorRef.current, {
      autoAlpha: isHovering ? 1 : 0,
      scale: isHovering ? 1 : 0.32,
      duration: isHovering ? 0.34 : 0.26,
      ease: isHovering ? "back.out(1.7)" : "power2.out",
    });

    // Cancel only the visibility animations. Pointer tracking uses its own tweens.
    return () => {
      preview.kill();
      cursor.kill();
    };
  }, [isHovering]);

  const moveFloatingLayers = (
    event: PointerEvent<HTMLElement>,
    projectIndex: number,
  ) => {
    const section = sectionRef.current;
    if (!section || event.pointerType === "touch") return;

    if (!isHovering) {
      if (!window.matchMedia(previewMedia).matches) return;
      setIsHovering(true);
    }
    if (projectIndex !== activeIndex) setActiveIndex(projectIndex);

    const rect = section.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { width: previewWidth, height: previewHeight } =
      getFloatingPreviewSize(featuredProjects[projectIndex]);
    const clampedX = Math.min(
      Math.max(x + 60, rect.width * 0.7),
      rect.width - previewWidth / 2,
    );
    const clampedY = Math.min(
      Math.max(y, previewHeight / 2),
      rect.height - previewHeight / 2,
    );

    previewXTo.current?.(clampedX);
    previewYTo.current?.(clampedY);
    cursorXTo.current?.(x);
    cursorYTo.current?.(y);
    innerXTo.current?.((x - rect.width / 2) * 0.025);
    innerYTo.current?.((y - rect.height / 2) * 0.035);
  };

  return (
    <section
      id="projects"
      className="relative z-10 scroll-mt-4 py-20 px-6 lg:px-16"
    >
      <div ref={sectionRef} className="relative max-w-7xl mx-auto">
        <div data-reveal className="flex items-end justify-between mb-16">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-xs font-mono tracking-[0.3em] text-primary uppercase">
                Selected Work
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground text-balance">
              Featured Projects
            </h2>
          </div>
          <Link
            href="/project"
            className="site-text-link hidden min-h-11 items-center gap-2 text-sm text-violet-300 md:flex"
          >
            All Projects
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div
          ref={previewRef}
          aria-hidden="true"
          className="featured-layer invisible pointer-events-none absolute left-0 top-0 z-20 hidden overflow-hidden rounded-[1.35rem] border border-primary/20 bg-secondary/90 shadow-[0_32px_90px_rgba(0,0,0,0.45)] transition-[width,height] duration-300 md:motion-safe:block"
          style={{
            width: activePreviewSize.width,
            height: activePreviewSize.height,
          }}
        >
          <div
            className="absolute inset-0 opacity-90 transition-[background] duration-500"
            style={{ background: activePreview.gradient }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.18),transparent_42%)] opacity-50" />
          <div
            ref={previewInnerRef}
            className="absolute inset-6 overflow-hidden rounded-2xl border border-white/15 bg-background/55 backdrop-blur-sm"
          >
            <div className="absolute inset-x-5 top-5 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-white/70">
              <span>{activePreview.eyebrow}</span>
              <span>{activeProject.year}</span>
            </div>
            <div
              className={`absolute top-16 overflow-hidden rounded-xl border border-white/10 bg-black/30 ${
                activeIsMobile
                  ? "left-1/2 w-[68%] -translate-x-1/2 aspect-[1/2.196]"
                  : "left-5 right-5 aspect-[2/1]"
              }`}
            >
              {activePreviewImage ? (
                <>
                  {!isActivePreviewImageLoaded ? (
                    <div className="absolute inset-0 overflow-hidden bg-white/[0.04]">
                      <div className="absolute inset-0 animate-pulse bg-[linear-gradient(110deg,transparent_0%,rgba(255,255,255,0.14)_42%,transparent_72%)]" />
                      <div className="absolute inset-4 grid grid-cols-4 gap-2">
                        <span className="col-span-2 rounded bg-white/20" />
                        <span className="col-span-2 rounded bg-white/10" />
                        <span className="rounded bg-white/10" />
                        <span className="rounded bg-white/20" />
                        <span className="col-span-2 rounded bg-white/10" />
                      </div>
                    </div>
                  ) : null}
                  <Image
                    src={activePreviewImage}
                    alt={`${activeProject.title} preview`}
                    fill
                    unoptimized
                    sizes="430px"
                    onLoad={() => markPreviewImageLoaded(activePreviewImage)}
                    className={`object-contain transition-opacity duration-300 ${
                      isActivePreviewImageLoaded ? "opacity-90" : "opacity-0"
                    }`}
                  />
                </>
              ) : (
                <>
                  <div
                    className="absolute inset-0 opacity-85"
                    style={{ background: activePreview.gradient }}
                  />
                  <div className="absolute inset-5 grid grid-cols-4 gap-2">
                    <span className="rounded bg-white/70" />
                    <span className="rounded bg-white/25" />
                    <span className="rounded bg-white/40" />
                    <span className="rounded bg-white/15" />
                    <span className="col-span-2 rounded bg-black/30" />
                    <span className="col-span-2 rounded bg-white/25" />
                  </div>
                </>
              )}
            </div>
            <div className="absolute bottom-5 left-5 right-5 pt-5">
              <p className="text-2xl font-semibold leading-none text-white">
                {activeProject.title}
              </p>
              <div className="mt-4 flex gap-2">
                {activeProject.tech_stack.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-mono text-white/75"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          ref={cursorRef}
          aria-hidden="true"
          className="featured-layer invisible pointer-events-none absolute left-0 top-0 z-30 hidden h-24 w-24 items-center justify-center rounded-full bg-primary text-sm font-medium text-white shadow-[0_18px_38px_rgba(124,58,237,0.35)] md:motion-safe:flex"
        >
          View
        </div>

        <div
          data-reveal-group
          className="relative flex flex-col"
          onPointerLeave={hideFloatingLayers}
          onPointerCancel={hideFloatingLayers}
          onFocus={hideFloatingLayers}
          onBlur={hideFloatingLayers}
        >
          {featuredProjects.map((project, i) => {
            const isDimmed = isHovering && activeIndex !== i;
            const preview = getProjectPreview(project, i);
            const projectClassName = `group/project featured-row relative -mx-6 overflow-hidden border-t border-border/30 px-6 py-7 transition-all duration-700 last:border-b md:py-9 ${
              isDimmed ? "opacity-45" : "opacity-100"
            }`;
            const projectStyle = {
              "--project-accent": preview.accent,
            } as CSSProperties;
            const projectContent = (
              <>
                <span className="absolute inset-0 bg-secondary/20 opacity-0 transition-opacity duration-700 group-hover/project:opacity-100" />
                <span
                  className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 opacity-0 blur-2xl transition-opacity duration-700 group-hover/project:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, ${preview.accent}33, transparent 44%)`,
                  }}
                />

                {project.image_url && (
                  <div
                    className={`featured-thumbnail relative overflow-hidden rounded-xl bg-secondary/80 ${isMobileProject(project) ? "aspect-[5/4]" : "aspect-[2.3/1]"}`}
                  >
                    <Image
                      src={project.image_url}
                      alt=""
                      fill
                      unoptimized
                      sizes="(min-width: 768px) 320px, 90vw"
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="relative z-10 grid gap-4 md:grid-cols-[80px_minmax(0,1fr)_minmax(170px,24%)_32px] md:items-center lg:grid-cols-[110px_minmax(0,1fr)_minmax(210px,26%)_32px]">
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-violet-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-muted-foreground">
                      {project.year}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-semibold tracking-tight text-foreground transition-colors duration-500 group-hover/project:text-[var(--project-accent)] group-focus-visible/project:text-[var(--project-accent)] md:text-3xl lg:text-4xl xl:text-5xl">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:hidden">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-4">
                    <span className="text-sm font-medium text-muted-foreground transition-colors duration-500 group-hover/project:text-foreground">
                      {project.category}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-border/50 bg-muted/50 px-2.5 py-1 text-[11px] font-mono text-muted-foreground transition-colors duration-500 group-hover/project:border-primary/30 group-hover/project:text-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="featured-action flex items-center gap-2 text-sm font-medium text-violet-300">
                    <span className="md:sr-only">
                      {project.linkKind === "android"
                        ? "Google Play"
                        : "Visit Website"}
                    </span>
                    <ArrowUpRight className="size-5 shrink-0 transition-all duration-500 group-hover/project:text-[var(--project-accent)]" />
                  </span>
                </div>
              </>
            );

            return (
              <ProjectLink
                key={project.slug}
                project={project}
                onPointerMove={(event) => moveFloatingLayers(event, i)}
                className={projectClassName}
                style={projectStyle}
              >
                {projectContent}
              </ProjectLink>
            );
          })}
        </div>

        <Link
          href="/project"
          className="site-text-link mt-8 flex min-h-11 items-center justify-center gap-2 text-sm text-violet-300 md:hidden"
        >
          View All Projects
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
