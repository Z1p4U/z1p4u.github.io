"use client";

import { useEffect } from "react";

const scrollLockKeys = new Set([
  " ",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
]);

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function usePageScrollLock(active: boolean, resetScroll: boolean) {
  useEffect(() => {
    if (
      !active ||
      prefersReducedMotion() ||
      (resetScroll && window.location.hash)
    ) {
      return;
    }

    const root = document.documentElement;
    const body = document.body;
    const previousScrollRestoration = window.history.scrollRestoration;

    if (resetScroll) {
      window.history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }

    const scrollX = resetScroll ? 0 : window.scrollX;
    const scrollY = resetScroll ? 0 : window.scrollY;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const preventScroll = (event: Event) => {
      event.preventDefault();
    };

    const preventKeyScroll = (event: KeyboardEvent) => {
      if (scrollLockKeys.has(event.key)) {
        event.preventDefault();
      }
    };
    const documentHeight = Math.max(
      root.scrollHeight,
      body.scrollHeight,
      root.offsetHeight,
      body.offsetHeight,
      root.clientHeight,
    );
    const viewportHeight = window.innerHeight;
    const scrollableHeight = Math.max(documentHeight - viewportHeight, 0);
    const thumbHeight =
      scrollableHeight > 0
        ? Math.max((viewportHeight / documentHeight) * viewportHeight, 40)
        : viewportHeight;
    const thumbTravel = Math.max(viewportHeight - thumbHeight, 0);
    const thumbTop =
      scrollableHeight > 0
        ? Math.min((scrollY / scrollableHeight) * thumbTravel, thumbTravel)
        : 0;

    root.classList.add("page-motion-lock");
    body.classList.add("page-motion-lock");
    root.style.setProperty("--page-scrollbar-thumb-height", thumbHeight + "px");
    root.style.setProperty("--page-scrollbar-thumb-top", thumbTop + "px");
    body.style.setProperty("--page-lock-top", -scrollY + "px");
    body.style.setProperty("--page-lock-left", -scrollX + "px");
    body.style.setProperty("--page-lock-padding", scrollbarWidth + "px");

    window.addEventListener("wheel", preventScroll, {
      capture: true,
      passive: false,
    });
    window.addEventListener("touchmove", preventScroll, {
      capture: true,
      passive: false,
    });
    window.addEventListener("keydown", preventKeyScroll, { capture: true });

    return () => {
      window.removeEventListener("wheel", preventScroll, { capture: true });
      window.removeEventListener("touchmove", preventScroll, { capture: true });
      window.removeEventListener("keydown", preventKeyScroll, {
        capture: true,
      });
      root.classList.remove("page-motion-lock");
      body.classList.remove("page-motion-lock");
      root.style.removeProperty("--page-scrollbar-thumb-height");
      root.style.removeProperty("--page-scrollbar-thumb-top");
      body.style.removeProperty("--page-lock-top");
      body.style.removeProperty("--page-lock-left");
      body.style.removeProperty("--page-lock-padding");
      window.history.scrollRestoration = previousScrollRestoration;
      window.scrollTo(scrollX, scrollY);
    };
  }, [active, resetScroll]);
}
