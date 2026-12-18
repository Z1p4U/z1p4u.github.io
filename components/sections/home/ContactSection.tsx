import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";

export function ContactSection() {
  return (
    <section className="relative z-10 py-32 px-6 lg:px-16">
      <div data-reveal-group className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-px w-12 bg-primary" />
          <span className="text-xs font-mono tracking-[0.3em] text-primary uppercase">
            Contact
          </span>
        </div>

        <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight">
          {"Have a project"}
          <br />
          {"in mind?"}
        </h2>

        <div className="mt-8 flex flex-col sm:flex-row items-start gap-3">
          <Link
            href="/contact"
            className="site-filled-button group gap-2 px-5 min-h-12 font-medium rounded-lg"
          >
            <span>{"Let's Talk"}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="mailto:zipshigoto310801@gmail.com"
            className="site-text-link inline-flex min-h-12 items-center gap-2 text-muted-foreground text-sm sm:px-4 sm:text-base"
          >
            <Mail className="w-4 h-4" />
            zipshigoto310801@gmail.com
          </Link>
        </div>
      </div>
    </section>
  );
}
