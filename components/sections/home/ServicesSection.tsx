"use client";

import { useState } from "react";
import {
  ArrowRight,
  Plus,
  Code2,
  Monitor,
  ShoppingCart,
  Smartphone,
  Server,
  Wrench,
} from "lucide-react";
import Link from "next/link";

const services = [
  {
    icon: Monitor,
    title: "Company Portfolios",
    description:
      "Show your services, past work and client stories on a fast site your team can update.",
  },
  {
    icon: ShoppingCart,
    title: "E-Commerce Platforms",
    description:
      "Give customers a simple path from browsing products to checkout, and manage orders and payments in one place.",
  },
  {
    icon: Server,
    title: "POS Systems",
    description:
      "Record sales, track inventory and see daily reports across your stores.",
  },
  {
    icon: Code2,
    title: "Custom Web Apps",
    description:
      "Replace repetitive spreadsheet work with dashboards, approval flows and reports built around your team.",
  },
  {
    icon: Smartphone,
    title: "Mobile Apps",
    description:
      "Reach customers on iOS and Android with a React Native app connected to your existing systems.",
  },
  {
    icon: Wrench,
    title: "WordPress Development",
    description:
      "Publish pages without editing code using a custom WordPress theme and flexible fields.",
  },
];

export function ServicesSection() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative z-10 scroll-mt-20 pt-10 pb-20 px-6 lg:px-16 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl">
        <div data-reveal className="flex items-center gap-4 mb-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-xs font-mono tracking-[0.3em] text-violet-400 uppercase">
            Services
          </span>
        </div>
        <div
          data-reveal
          className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 md:mb-11"
        >
          <h2 id="services-heading" className="font-bold tracking-tight">
            What I can build for you.
          </h2>
          <Link
            href="/service"
            className="site-text-link flex min-h-11 items-center gap-2 text-sm text-violet-300"
          >
            View all services
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div data-reveal-group className="service-list">
          {services.map((service, index) => {
            const open = active === index;
            const id = `service-${index}`;
            return (
              <div
                key={service.title}
                className="service-item"
                data-open={open}
              >
                <h3>
                  <button
                    type="button"
                    className="service-toggle site-ghost-button"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setActive(open ? null : index)}
                  >
                    <service.icon className="service-icon" aria-hidden />
                    {service.title}
                    <Plus className="service-plus" aria-hidden />
                  </button>
                </h3>
                <div id={id} aria-hidden={!open} className="service-panel">
                  <div>
                    <p>{service.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
