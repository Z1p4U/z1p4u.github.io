import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { timeline } from "@/constants/experience";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative z-10 scroll-mt-12 border-b border-border/50 px-6 py-20 lg:px-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[2fr_3fr]">
        <div data-reveal className="self-start md:sticky md:top-28">
          <p className="mb-4 font-mono text-xs uppercase tracking-[.3em] text-violet-400">
            About me
          </p>
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
            Experience
          </h2>
          <Link
            href="/about"
            className="site-outline-button mt-5 min-h-11 rounded-full px-4 gap-2 text-sm"
          >
            More about me <ArrowRight size={16} />
          </Link>
        </div>
        <ol data-reveal-group className="ml-1.5 border-l border-violet-400/30">
          {timeline.map((entry) => (
            <li className="relative pb-10 pl-8 last:pb-0" key={entry.company}>
              <span
                aria-hidden
                className="absolute -left-[5.5px] top-1 size-2.5 rounded-full bg-violet-400 ring-4 ring-violet-400/10"
              />
              <p className="font-mono text-xs uppercase tracking-wider text-violet-300">
                {entry.period}
              </p>
              <h3 className="mt-2 text-2xl font-medium tracking-tight">
                {entry.company}
              </h3>
              <p className="mt-1 text-muted-foreground">{entry.title}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
