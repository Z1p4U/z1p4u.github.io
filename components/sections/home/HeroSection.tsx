"use client";

import { ArrowDown, ArrowUpRight, Github, Mail, Phone } from "lucide-react";
import { usePortfolioOverview } from "@/hooks/use-public-portfolio";
import { location, phoneNumbers, yearsExperience } from "@/constants/profile";
import { GlassMark } from "./GlassMark";

export function HeroSection() {
  const { profile } = usePortfolioOverview();
  const names = profile.name.trim().split(/\s+/);
  const lastName = names.length > 1 ? names.pop() : "";
  const { clients_count: clients, projects_count: projects } = profile.stats;
  const metrics = [
    [yearsExperience, "Years exp."],
    [clients, "Clients"],
    [projects, "Projects"],
  ];

  return (
    <section className="home-hero relative z-10">
      <div className="hero-body" data-reveal-group>
        <div className="hero-availability">
          {profile.availability || "Available for freelance & part-time work"}
        </div>
        <h1>
          {names.join(" ")}{" "}
          <span>{lastName}.</span>
        </h1>
        <GlassMark shape="infinity" />
        <div className="hero-intro">
          <p>
            I build websites, mobile apps, and business software that help
            companies work better.
          </p>
          <p>
            Full-stack developer based in {location}, with {yearsExperience}+
            years of experience and {projects}+ delivered projects.
          </p>
        </div>
        <div className="hero-actions">
          <a href="#projects" className="site-filled-button">
            <span>View My Work</span>
            <ArrowUpRight size={21} />
          </a>
          {profile.cv_url && (
            <a href={profile.cv_url} download className="site-outline-button">
              <span>Download CV</span>
              <ArrowDown size={19} />
            </a>
          )}
        </div>
      </div>
      <div className="hero-bar" data-reveal>
        <dl>
          {metrics.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}+</dd>
            </div>
          ))}
        </dl>
        <div className="hero-socials">
          {profile.github_url && (
            <a
              className="site-text-link"
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Github />
            </a>
          )}
          <a
            className="site-text-link"
            href={`mailto:${profile.email}`}
            aria-label="Email"
          >
            <Mail />
          </a>
          <a
            className="site-text-link"
            href={phoneNumbers[1].href}
            aria-label={`Call ${phoneNumbers[1].number}`}
          >
            <Phone />
          </a>
        </div>
      </div>
    </section>
  );
}
