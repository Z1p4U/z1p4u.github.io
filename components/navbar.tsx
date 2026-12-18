"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileMenu } from "@/components/mobile-menu";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import MagnetBtn from "@/components/global/MagnetBtn";
import { navLinks } from "@/constants/site";
import { useNavContrast } from "@/hooks/use-nav-contrast";

export function Navbar() {
  const [showScrolledNav, setShowScrolledNav] = useState(false);
  const pathname = usePathname();
  const { navRef, navTextColors } = useNavContrast(pathname);

  const isActiveRoute = (href: string) =>
    pathname === href || (href === "/project" && pathname === "/projects");
  const hireMeContrast = showScrolledNav
    ? "dark"
    : navTextColors.hireMe === "#000"
      ? "light"
      : navTextColors.hireMe === "#fff"
        ? "dark"
        : undefined;

  useEffect(() => {
    const handleScroll = () => {
      setShowScrolledNav(window.scrollY >= 110);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        ref={navRef}
        className="site-nav fixed left-0 top-0 z-50 w-full px-4 pt-4"
        data-scrolled={showScrolledNav}
      >
        <div
          className={cn(
            "site-nav-shell relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between rounded-full border px-5 lg:px-8",
            showScrolledNav && "site-nav-scrolled",
          )}
        >
          <Link
            href="/"
            className="inline-flex min-w-21.5 items-center"
            aria-label="Thant Zin Htet home"
          >
            <Image
              src="/assets/logo/logo.png"
              alt="Thant Zin Htet logo"
              width={70}
              height={70}
              priority
              className="h-16 w-16 object-contain"
              data-nav-color="logo"
              style={{
                filter:
                  !showScrolledNav && navTextColors.logo === "#000"
                    ? "invert(1)"
                    : undefined,
              }}
            />
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const isActive = isActiveRoute(link.href);
              return (
                <MagnetBtn key={link.href} strength={0.34}>
                  <Link
                    href={link.href}
                    data-nav-color={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "site-nav-link relative inline-flex h-10 items-center px-4 text-[15px] font-medium transition-colors duration-200",
                      isActive
                        ? "text-primary"
                        : "text-foreground hover:text-foreground",
                    )}
                    style={
                      isActive || showScrolledNav
                        ? undefined
                        : { color: navTextColors[link.href] }
                    }
                  >
                    {link.label}
                  </Link>
                </MagnetBtn>
              );
            })}
          </div>

          <div className="hidden min-w-21.5 justify-end md:flex">
            <MagnetBtn strength={0.3}>
              <Link
                href="/contact"
                className="site-outline-button rounded-full border border-border/50 px-4 py-2 text-sm font-medium text-muted-foreground"
                data-nav-color="hireMe"
                data-contrast={hireMeContrast}
              >
                <span>Hire Me</span>
                <ArrowUpRight className="ml-2 size-4" />
              </Link>
            </MagnetBtn>
          </div>
        </div>
      </header>
      <MobileMenu scrolled={showScrolledNav} pathname={pathname} />
    </>
  );
}
