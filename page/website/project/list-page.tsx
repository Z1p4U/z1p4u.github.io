"use client";

import Link from "next/link";
import { useState } from "react";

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
              onClick={() => {
                setActiveCategory(category);
                setCurrentPage(1);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-full transition-all duration-200",
                activeCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-muted border border-border/50",
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div data-reveal-group className="grid md:grid-cols-2 gap-6">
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
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm rounded-full border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, index) => {
              const page = index + 1;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-9 h-9 text-sm rounded-full border transition-colors",
                    currentPage === page
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40",
                  )}
                >
                  {page}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm rounded-full border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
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
            <Link href="/contact" className="text-primary hover:underline">
              contact me personally
            </Link>{" "}
            and I can share demos when owner permission is available.
          </p>
        </div>
      </div>
    </div>
  );
}
