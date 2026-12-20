import { PortfolioSchema } from "@/components/portfolio-schema"
import { pageMetadata } from "@/lib/seo"
import Image from "next/image"
import { Briefcase, Code2, Heart, Laptop, Smartphone } from "lucide-react"
import { timeline } from "@/constants/experience"
import { location, yearsExperience } from "@/constants/profile"

const companyIcons: Record<string, typeof Briefcase> = {
  Freelance: Smartphone,
  Innoscript: Laptop,
  "Yolo Digital Myanmar": Code2,
}

export const metadata = pageMetadata(
  "/about",
  "About Thant Zin Htet | Full-Stack Developer",
  "Explore Thant Zin Htet’s experience building websites, mobile apps and business software for clients and teams, including Innoscript.",
)

const values = [
  {
    title: "Clean, Maintainable Code",
    description:
      "I focus on readable, scalable code structure and practical architecture decisions.",
  },
  {
    title: "Product-Focused Delivery",
    description:
      "I prioritize user outcomes and business goals, not just technical implementation.",
  },
  {
    title: "Clear Communication",
    description:
      "I keep project updates transparent with realistic timelines and clear expectations.",
  },
  {
    title: "Continuous Improvement",
    description:
      "I actively improve workflows and keep up with modern JavaScript and backend tooling.",
  },
]

const highlights = [
  {
    label: "Experience",
    value: `${yearsExperience}+ Years`,
    detail: "Full-stack web and mobile delivery",
  },
  {
    label: "Projects",
    value: "30+",
    detail: "Client projects completed",
  },
  {
    label: "Clients",
    value: "20+",
    detail: "Across agency and freelance work",
  },
  {
    label: "Availability",
    value: "Remote",
    detail: `Based in ${location}`,
  },
]

export default function AboutPage() {
  return (
    <div className="relative z-10 pt-32 pb-24 px-6">
      <PortfolioSchema type="ProfilePage" />
      <div className="max-w-6xl mx-auto">
        <div
          data-reveal
          className="mb-12 flex flex-col gap-8 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="text-sm font-mono tracking-[0.3em] text-primary uppercase mb-4">
              About Me
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
              {"I'm "}
              <span className="text-primary">Thant Zin Htet</span>
              {", a Full-Stack Web Developer"}
            </h1>
            <p className="text-muted-foreground leading-relaxed max-w-2xl">
              I build e-commerce platforms, POS systems, custom CMS websites,
              and mobile apps with a focus on clean code and reliable product
              delivery. I’m based in {location} and available for freelance and
              part-time projects.
            </p>
          </div>
          <Image
            src="/assets/portrait.webp"
            width={240}
            height={240}
            alt="Thant Zin Htet"
            className="size-44 max-md:order-first max-md:self-center md:size-56 shrink-0 object-cover rounded-3xl"
          />
        </div>

        <div
          data-reveal-group
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16"
        >
          {highlights.map((item) => (
            <div
              key={item.label}
              className="p-5 rounded-2xl border border-border/50 bg-secondary/30"
            >
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">
                {item.label}
              </p>
              <p className="text-2xl md:text-3xl font-bold text-primary mb-1">
                {item.value}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6 mb-24">
          <div
            data-reveal
            className="lg:col-span-3 lg:sticky lg:top-28 self-start p-8 rounded-2xl border border-border/50 bg-secondary/30"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6">
              Professional Summary
            </h2>
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>
                I started working as a developer in February 2022. I’ve worked
                remotely with Innoscript since 2023 and as a Full-Stack Web
                Developer at Ravus Law Firm since January 2026. I also take on
                freelance web and mobile projects.
              </p>
              <p>
                My primary stack includes React, Next.js, React Native, Laravel,
                and Node.js. I have built full-stack solutions across web and
                mobile, including storefronts, POS tools, and CMS-based
                platforms.
              </p>
              <p>
                In previous roles at Netscriper Co., Ltd. and Yolo Digital
                Myanmar, I delivered production features, API integrations, and
                custom WordPress builds with ACF while managing deployments and
                server setup workflows.
              </p>
              <p>
                I enjoy working with product-driven teams, writing maintainable
                code, and shipping user-friendly applications that can evolve
                over time.
              </p>
            </div>
          </div>

          <div data-reveal-group className="lg:col-span-2 flex flex-col gap-4">
            {timeline.map((item) => {
              const Icon = companyIcons[item.company] ?? Briefcase
              return (
                <div
                  key={item.company}
                  className="group p-6 rounded-2xl border border-border/50 bg-secondary/30 hover:border-primary/30 transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-mono text-primary mb-1">
                        {item.period}
                      </p>
                      <h3 className="text-base font-semibold text-foreground">
                        {item.company} · {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div>
          <div data-reveal className="flex items-center gap-3 mb-8">
            <Heart className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">How I Work</h2>
          </div>
          <div data-reveal-group className="grid sm:grid-cols-2 gap-6">
            {values.map((value) => (
              <div
                key={value.title}
                className="p-7 rounded-2xl border border-border/50 bg-secondary/30 hover:border-primary/30 transition-all duration-300"
              >
                <h3 className="text-lg font-bold text-foreground mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
