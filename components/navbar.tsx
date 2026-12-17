"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import MagnetBtn from "@/components/global/MagnetBtn";
import { setOutlineButtonPosition } from "@/lib/outline-button";
import Image from "next/image";

const navLinks = [
  { href: "/", label: "Home", visible: true },
  { href: "/about", label: "About", visible: true },
  { href: "/service", label: "Services", visible: true },
  { href: "/project", label: "Projects", visible: true },
  { href: "/pricing", label: "Pricing", visible: false },
  { href: "/contact", label: "Contact", visible: true },
];

type RgbaColor = { red: number; green: number; blue: number; alpha: number };

function parseComputedColor(value: string): RgbaColor | null {
  const match = value.match(/rgba?\(([^)]+)\)/i);
  if (!match) return null;

  const channels = match[1].replace("/", " ").trim().split(/[\s,]+/);
  if (channels.length < 3) return null;

  const channel = (part: string) =>
    part.endsWith("%")
      ? (Number.parseFloat(part) / 100) * 255
      : Number.parseFloat(part);
  const alpha = channels[3]
    ? channels[3].endsWith("%")
      ? Number.parseFloat(channels[3]) / 100
      : Number.parseFloat(channels[3])
    : 1;

  return {
    red: channel(channels[0]),
    green: channel(channels[1]),
    blue: channel(channels[2]),
    alpha,
  };
}

function compositeColor(foreground: RgbaColor, background: RgbaColor): RgbaColor {
  const alpha = foreground.alpha + background.alpha * (1 - foreground.alpha);
  if (!alpha) return { red: 0, green: 0, blue: 0, alpha: 0 };

  return {
    red:
      (foreground.red * foreground.alpha +
        background.red * background.alpha * (1 - foreground.alpha)) /
      alpha,
    green:
      (foreground.green * foreground.alpha +
        background.green * background.alpha * (1 - foreground.alpha)) /
      alpha,
    blue:
      (foreground.blue * foreground.alpha +
        background.blue * background.alpha * (1 - foreground.alpha)) /
      alpha,
    alpha,
  };
}

function sampleImageColor(
  image: HTMLImageElement,
  x: number,
  y: number,
  context: CanvasRenderingContext2D,
): RgbaColor | null {
  if (!image.complete || !image.naturalWidth || !image.naturalHeight) return null;

  try {
    const imageUrl = new URL(image.currentSrc || image.src, document.baseURI);
    if (imageUrl.origin !== window.location.origin) return null;
  } catch {
    return null;
  }

  const rect = image.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    return null;
  }

  const style = window.getComputedStyle(image);
  const fit = style.objectFit;
  let renderedWidth = rect.width;
  let renderedHeight = rect.height;

  if (fit === "cover" || fit === "contain" || fit === "scale-down") {
    const scaleX = rect.width / image.naturalWidth;
    const scaleY = rect.height / image.naturalHeight;
    const scale =
      fit === "cover"
        ? Math.max(scaleX, scaleY)
        : fit === "scale-down"
          ? Math.min(1, scaleX, scaleY)
          : Math.min(scaleX, scaleY);
    renderedWidth = image.naturalWidth * scale;
    renderedHeight = image.naturalHeight * scale;
  }

  const [positionX = "50%", positionY = "50%"] = style.objectPosition.split(" ");
  const positionOffset = (position: string, freeSpace: number) => {
    if (position.endsWith("%")) {
      return (Number.parseFloat(position) / 100) * freeSpace;
    }
    if (position === "center") return freeSpace / 2;
    if (position === "right" || position === "bottom") return freeSpace;
    return Number.parseFloat(position) || 0;
  };
  const offsetX = positionOffset(positionX, rect.width - renderedWidth);
  const offsetY = positionOffset(positionY, rect.height - renderedHeight);
  const sourceX = Math.floor(
    ((x - rect.left - offsetX) / renderedWidth) * image.naturalWidth,
  );
  const sourceY = Math.floor(
    ((y - rect.top - offsetY) / renderedHeight) * image.naturalHeight,
  );
  if (
    sourceX < 0 ||
    sourceX >= image.naturalWidth ||
    sourceY < 0 ||
    sourceY >= image.naturalHeight
  ) {
    return null;
  }

  try {
    context.clearRect(0, 0, 1, 1);
    context.drawImage(image, sourceX, sourceY, 1, 1, 0, 0, 1, 1);
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    return { red, green, blue, alpha: alpha / 255 };
  } catch {
    context.canvas.width = 1;
    return null;
  }
}

function getTextColorAtPoint(
  nav: HTMLElement,
  x: number,
  y: number,
  context: CanvasRenderingContext2D,
): string {
  const pageBackground =
    parseComputedColor(window.getComputedStyle(document.body).backgroundColor) ??
    parseComputedColor(
      window.getComputedStyle(document.documentElement).backgroundColor,
    ) ?? { red: 6, green: 6, blue: 14, alpha: 1 };
  let background = pageBackground;
  const elements = document
    .elementsFromPoint(x, y)
    .filter((element) => !nav.contains(element));

  for (const element of elements.reverse()) {
    const style = window.getComputedStyle(element);
    const opacity = Number.parseFloat(style.opacity) || 0;
    const color = parseComputedColor(style.backgroundColor);

    if (color && color.alpha > 0 && opacity > 0) {
      background = compositeColor(
        { ...color, alpha: color.alpha * opacity },
        background,
      );
    }

    if (element instanceof HTMLImageElement) {
      const imageColor = sampleImageColor(element, x, y, context);
      if (imageColor && opacity > 0) {
        background = compositeColor(
          { ...imageColor, alpha: imageColor.alpha * opacity },
          background,
        );
      }
    }
  }

  const luminance = [background.red, background.green, background.blue]
    .map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, channel, index) =>
      sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

  return luminance > 0.179 ? "#000" : "#fff";
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrolledNav, setShowScrolledNav] = useState(false);
  const [navTextColors, setNavTextColors] = useState<Record<string, string>>({});
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();

  const visibleNavLinks = navLinks.filter((link) => link.visible);
  const isActiveRoute = (href: string) =>
    pathname === href || (href === "/project" && pathname === "/projects");
  const hireMeContrast =
    navTextColors.__hireMe === "#000"
      ? "light"
      : navTextColors.__hireMe === "#fff"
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

  useEffect(() => {
    const nav = navRef.current;
    const context = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    });
    if (!nav || !context) return;

    context.canvas.width = 1;
    context.canvas.height = 1;
    let frame = 0;

    const updateTextColors = () => {
      frame = 0;
      const nextColors: Record<string, string> = {};

      nav
        .querySelectorAll<HTMLAnchorElement>(".site-nav-link")
        .forEach((link: HTMLAnchorElement) => {
          const rect = link.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const href = link.getAttribute("href");
          if (!href) return;
          nextColors[href] = getTextColorAtPoint(
            nav,
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            context,
          );
        });

      const hireMeButton = nav.querySelector<HTMLElement>(".site-outline-button");
      if (hireMeButton) {
        const rect = hireMeButton.getBoundingClientRect();
        if (rect.width && rect.height) {
          nextColors.__hireMe = getTextColorAtPoint(
            nav,
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            context,
          );
        }
      }

      const logo = nav.querySelector<HTMLImageElement>("[data-adaptive-logo]");
      if (logo) {
        const rect = logo.getBoundingClientRect();
        if (rect.width && rect.height) {
          nextColors.__logo = getTextColorAtPoint(
            nav,
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            context,
          );
        }
      }

      setNavTextColors((current) => {
        const unchanged = Object.keys(nextColors).every(
          (href) => current[href] === nextColors[href],
        );
        return unchanged ? current : nextColors;
      });
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateTextColors);
    };
    const contentObserver = new MutationObserver(scheduleUpdate);
    contentObserver.observe(document.body, { childList: true, subtree: true });

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    document.addEventListener("load", scheduleUpdate, true);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      document.removeEventListener("load", scheduleUpdate, true);
      contentObserver.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const renderDesktopLinks = () => (
    <div className="hidden md:flex items-center gap-2">
      {visibleNavLinks.map((link) => {
        const isActive = isActiveRoute(link.href);
        return (
          <MagnetBtn key={link.href} strength={0.34}>
            <Link
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "site-nav-link relative inline-flex h-10 items-center px-4 text-[15px] font-medium transition-colors duration-200",
                isActive
                  ? "is-active text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
              style={isActive ? undefined : { color: navTextColors[link.href] }}
            >
              {link.label}
            </Link>
          </MagnetBtn>
        );
      })}
    </div>
  );

  return (
    <>
      <header
        ref={navRef}
        className="site-nav fixed left-0 top-0 z-50 w-full px-4 pt-4"
      >
        <div
          className={cn(
            "site-nav-shell relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between rounded-full border px-5 lg:px-8",
            showScrolledNav
              ? "site-nav-scrolled bg-linear-to-b from-secondary/50 to-background/90 backdrop-blur-sm"
              : "site-nav-top",
          )}
        >
          <Link
            href="/"
            className="inline-flex min-w-21.5 items-center"
            onClick={() => setMenuOpen(false)}
            aria-label="Thant Zin Htet home"
          >
            <Image
              src="/assets/logo/logo.png"
              alt="Thant Zin Htet logo"
              width={70}
              height={70}
              priority
              className="h-16 w-16 object-contain"
              data-adaptive-logo
              style={{ filter: navTextColors.__logo === "#000" ? "invert(1)" : undefined }}
            />
          </Link>

          {renderDesktopLinks()}

          <div className="hidden min-w-21.5 justify-end md:flex">
            <MagnetBtn strength={0.3}>
              <Link
                href="/contact"
                className="site-outline-button rounded-full border border-border/50 px-4 py-2 text-sm font-medium text-muted-foreground"
                data-contrast={hireMeContrast}
                onPointerEnter={setOutlineButtonPosition}
                onPointerMove={setOutlineButtonPosition}
              >
                <span>Hire Me</span>
              </Link>
            </MagnetBtn>
          </div>

          <button
            className="burger p-2 flex md:!hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div
        className={cn("bg-clip-path md:hidden", menuOpen && "active")}
        onClick={() => setMenuOpen(false)}
      >
        <div
          className="flex flex-col justify-center items-center gap-5"
          onClick={(event) => event.stopPropagation()}
        >
          {visibleNavLinks.map((link, index) => (
            <div
              key={link.href}
              className={cn(
                menuOpen
                  ? `ani_slide_down ani_delay_${index + 1}`
                  : `ani_slide_up ani_delay_${index + 1}`,
              )}
            >
              <Link
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "nav_link hover:no-underline",
                  isActiveRoute(link.href) && "active",
                )}
              >
                {link.label}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
