"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import MagnetBtn from "@/components/global/MagnetBtn";
import { isNavLinkActive, navLinks } from "@/constants/site";
import { prefersReducedMotion } from "@/hooks/use-page-scroll-lock";

export function MobileMenu({
  scrolled,
  pathname,
}: {
  scrolled: boolean;
  pathname: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);

  function open() {
    const el = dialog.current;
    if (!el) return;
    if (!el.open) {
      el.showModal();
      el.querySelector(".menu-scroll")?.scrollTo(0, 0);
      // Commit the offscreen starting position before transitioning in.
      el.getBoundingClientRect();
    }
    setExpanded(true);
  }

  function close() {
    setExpanded(false);
    if (prefersReducedMotion()) dialog.current?.close();
  }

  useEffect(() => {
    const el = dialog.current;
    if (expanded || !el?.open) return;
    // Covers cancelled transitions, e.g. switching motion preferences.
    const timer = window.setTimeout(() => el.close(), 900);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 768px)");
    function onResize() {
      if (desktop.matches) {
        dialog.current?.close();
        setExpanded(false);
      }
    }
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>("a,button");
    const first = items[0],
      last = items[items.length - 1];
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <MagnetBtn followTouch className="mobile-trigger-wrap" strength={0.3}>
        <button
          type="button"
          className="mobile-trigger"
          data-floating={scrolled}
          aria-controls="mobile-navigation"
          aria-label="Open menu"
          aria-expanded={expanded}
          aria-haspopup="dialog"
          onClick={open}
        >
          <span className="menu-lines" aria-hidden />
        </button>
      </MagnetBtn>
      <dialog
        ref={dialog}
        id="mobile-navigation"
        aria-labelledby="menu-title"
        data-expanded={expanded}
        data-floating={scrolled}
        onKeyDown={handleKeys}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <MagnetBtn followTouch className="menu-close-wrap" strength={0.3}>
          <button
            type="button"
            className="menu-close"
            aria-label={expanded ? "Close menu" : "Reopen menu"}
            onClick={expanded ? close : open}
          >
            <span className="menu-lines" aria-hidden />
          </button>
        </MagnetBtn>
        <div
          className="menu-panel"
          onTransitionEnd={(event) => {
            if (
              !expanded &&
              event.target === event.currentTarget &&
              event.propertyName === "transform"
            ) {
              dialog.current?.close();
            }
          }}
        >
          <div className="menu-scroll">
            <div className="menu-content">
              <nav aria-label="Mobile">
                <p id="menu-title">Navigation</p>
                {navLinks.map((link, i) => {
                  const active = isNavLinkActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      style={{
                        transitionDelay: `${(expanded ? 100 : 0) + i * 30}ms`,
                      }}
                      onNavigate={() => {
                        if (link.href === pathname) {
                          window.scrollTo({ top: 0, behavior: "instant" });
                        }
                        close();
                      }}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="menu-social">
                <p>Connect</p>
                <MagnetBtn followTouch strength={0.26}>
                  <a
                    href="https://github.com/Z1p4U"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub <ArrowUpRight />
                  </a>
                </MagnetBtn>
                <MagnetBtn followTouch strength={0.26}>
                  <a href="mailto:zipshigoto310801@gmail.com">
                    Email <ArrowUpRight />
                  </a>
                </MagnetBtn>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
