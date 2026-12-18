"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import {
  getPortfolioProjects,
  projectCategories,
} from "@/lib/portfolio-projects";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./project-card";

const PROJECTS_PER_PAGE = 8;
const categories = ["All", ...projectCategories];
const projects = getPortfolioProjects();

export default function ProjectsPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const results = useRef<HTMLDivElement>(null);

  function goToPage(page: number) {
    if (page === currentPage) return;
    setCurrentPage(page);
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PROJECTS_PER_PAGE),
  );
  const start = (currentPage - 1) * PROJECTS_PER_PAGE;
  const paginatedProjects = filtered.slice(start, start + PROJECTS_PER_PAGE);

  return (
    <div className="relative z-10 pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div data-reveal className="mb-12">
          <p className="text-sm font-mono tracking-[0.3em] text-primary uppercase mb-4">
            My Work
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Projects
          </h1>
          <p className="text-muted-foreground leading-relaxed max-w-2xl">
            Explore websites and mobile apps I built for clients using
            WordPress, React, and React Native. Select a project to visit its
            website or Google Play listing.
          </p>
        </div>

        <div data-reveal className="flex flex-wrap gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              aria-pressed={activeCategory === category}
              onClick={() => {
                setActiveCategory(category);
                setCurrentPage(1);
              }}
              className={cn(
                "px-3.5 min-h-11 text-sm font-medium rounded-full",
                activeCategory === category
                  ? "site-filled-button"
                  : "site-outline-button",
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <p className="sr-only" role="status">
          {activeCategory} projects, page {currentPage} of {totalPages}
        </p>
        <div
          data-reveal-group
          ref={results}
          tabIndex={-1}
          aria-label="Project results"
          role="region"
          className="grid scroll-mt-24 md:grid-cols-2 gap-6 outline-none"
        >
          {paginatedProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>

        {totalPages > 1 && (
          <div
            data-reveal
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="site-outline-button min-h-11 px-4 text-sm rounded-full disabled:opacity-40"
            >
              Previous
            </button>
            <div className="order-first flex w-full justify-center gap-1 sm:order-none sm:w-auto">
              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={cn(
                      "size-11 text-sm rounded-full",
                      currentPage === page
                        ? "site-filled-button"
                        : "site-outline-button",
                    )}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="site-outline-button min-h-11 px-4 text-sm rounded-full disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}

        <div
          data-reveal
          className="mt-12 p-6 rounded-2xl border border-primary/20 bg-primary/5"
        >
          <p className="text-sm text-muted-foreground leading-relaxed">
            I also have in-house POS systems, HR software, and internal apps
            that are still in development or private by owner policy. If you
            want to review those examples,{" "}
            <Link href="/contact" className="site-text-link text-violet-300">
              contact me personally
            </Link>{" "}
            and I can share demos when owner permission is available.
          </p>
        </div>
      </div>
    </div>
  );
}
