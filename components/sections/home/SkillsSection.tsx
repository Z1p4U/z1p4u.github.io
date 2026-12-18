"use client";

import { useState, type CSSProperties } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiHtml5,
  SiCss,
  SiExpo,
  SiLaravel,
  SiNodedotjs,
  SiDotnet,
  SiWordpress,
  SiWoo,
  SiMysql,
  SiPostgresql,
  SiMongodb,
  SiFirebase,
  SiGit,
  SiDocker,
} from "react-icons/si";

const groups = [
  {
    label: "Frontend",
    tools: [
      { name: "React", icon: SiReact, color: "#61dafb" },
      { name: "Next.js", icon: SiNextdotjs, color: "#f4f4f5" },
      { name: "TypeScript", icon: SiTypescript, color: "#5097ef" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38bdf8" },
      { name: "HTML5", icon: SiHtml5, color: "#f36b44" },
      { name: "CSS3", icon: SiCss, color: "#a77af8" },
    ],
  },
  {
    label: "Mobile",
    tools: [
      { name: "React Native", icon: SiReact, color: "#60d7f9" },
      { name: "Expo", icon: SiExpo, color: "#f4f4f5" },
    ],
  },
  {
    label: "Backend",
    tools: [
      { name: "Laravel", icon: SiLaravel, color: "#ff584f" },
      { name: "Node.js", icon: SiNodedotjs, color: "#80cb64" },
      { name: "C# / .NET", icon: SiDotnet, color: "#af8cff" },
    ],
  },
  {
    label: "CMS",
    tools: [
      { name: "WordPress", icon: SiWordpress, color: "#63b4e4" },
      { name: "ACF", icon: SlidersHorizontal, color: "#50c5ee" },
      { name: "WooCommerce", icon: SiWoo, color: "#ae88ef" },
    ],
  },
  {
    label: "Data & tools",
    tools: [
      { name: "MySQL", icon: SiMysql, color: "#71b7d6" },
      { name: "PostgreSQL", icon: SiPostgresql, color: "#77acd9" },
      { name: "MongoDB", icon: SiMongodb, color: "#5cc16e" },
      { name: "Firebase", icon: SiFirebase, color: "#ffb33a" },
      { name: "Git", icon: SiGit, color: "#f66c51" },
      { name: "Docker", icon: SiDocker, color: "#49aeff" },
    ],
  },
];
const categories = ["All", ...groups.map((group) => group.label)];
const tools = groups.flatMap((group) =>
  group.tools.map((tool) => ({ ...tool, group: group.label })),
);

export function SkillsSection() {
  const [selected, setSelected] = useState("All");
  const visible =
    selected === "All"
      ? tools
      : tools.filter((tool) => tool.group === selected);

  return (
    <section
      id="skills"
      className="relative z-10 scroll-mt-16 px-6 py-16 lg:px-16 lg:py-24"
      aria-labelledby="skills-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div data-reveal className="mb-4 flex items-center gap-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-xs font-mono tracking-[.3em] text-violet-400 uppercase">
            Tech stack
          </span>
        </div>
        <div
          data-reveal
          className="mb-8 flex flex-wrap items-center justify-between gap-6 lg:mb-11"
        >
          <h2
            id="skills-heading"
            className="text-3xl font-bold tracking-tight md:text-5xl"
          >
            Tools I use
          </h2>
          <div
            role="group"
            aria-label="Filter technologies"
            className="tech-filters"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-controls="tech-list"
                aria-pressed={selected === category}
                onClick={() => setSelected(category)}
                className={
                  selected === category
                    ? "site-filled-button"
                    : "site-ghost-button"
                }
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <div data-reveal>
          <p role="status" className="sr-only">
            {visible.length} tools shown
          </p>
          <ul
            id="tech-list"
            className="tech-grid"
            data-filtered={selected !== "All"}
          >
            {visible.map(({ name, icon: Icon, color }, index) => (
              <li
                key={name}
                style={
                  {
                    "--brand": color,
                    "--stagger": `${index * 20}ms`,
                  } as CSSProperties
                }
              >
                <Icon aria-hidden />
                <span>
                  {name === "WooCommerce" ? (
                    <>
                      Woo
                      <wbr />
                      Commerce
                    </>
                  ) : (
                    name
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
