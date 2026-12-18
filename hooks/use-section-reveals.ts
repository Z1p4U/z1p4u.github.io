"use client";

import { useEffect, useRef } from "react";

const targets = "[data-reveal], [data-reveal-group] > *";

export function useSectionReveals(pathname: string) {
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    // On navigation the existing page cover starts sliding away after 220ms.
    let entranceDelay = previousPath.current === pathname ? 0 : 230;
    previousPath.current = pathname;

    const observer = new IntersectionObserver((entries) => {
      let order = 0;

      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (!element.isConnected) {
          observer.unobserve(element);
          continue;
        }
        if (!entry.isIntersecting) {
          element.dataset.revealPending = "";
          continue;
        }

        observer.unobserve(element);
        if (entranceDelay || element.hasAttribute("data-reveal-pending")) {
          const delay = entranceDelay + Math.min(order++, 3) * 65;
          element.style.setProperty("--reveal-delay", `${delay}ms`);
          delete element.dataset.revealPending;
        }
      }
      entranceDelay = 0;
    });

    const observe = (root: Element) => {
      if (root.matches(targets)) observer.observe(root);
      root.querySelectorAll(targets).forEach((item) => observer.observe(item));
    };

    observe(document.body);

    // Filters, pagination and streamed routes can replace a grid after mount.
    const updates = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) observe(node);
        });
      }
    });
    updates.observe(document.querySelector("main") ?? document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      updates.disconnect();
      observer.disconnect();
    };
  }, [pathname]);
}
