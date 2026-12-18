"use client";

import { useEffect, useRef, useState } from "react";
import { getTextColorAtPoint } from "@/lib/nav-contrast";

export function useNavContrast(pathname: string) {
  const [navTextColors, setNavTextColors] = useState<Record<string, string>>(
    {},
  );
  const navRef = useRef<HTMLElement>(null);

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
        .querySelectorAll<HTMLElement>("[data-nav-color]")
        .forEach((element) => {
          const key = element.dataset.navColor;
          const rect = element.getBoundingClientRect();
          if (!key || !rect.width || !rect.height) return;

          nextColors[key] = getTextColorAtPoint(
            nav,
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            context,
          );
        });

      setNavTextColors((current) => {
        const unchanged =
          Object.keys(current).length === Object.keys(nextColors).length &&
          Object.keys(nextColors).every(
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

  return { navRef, navTextColors };
}
