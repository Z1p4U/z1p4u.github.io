"use client";

import { useEffect, useRef } from "react";

export function StarField() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const fragment = document.createDocumentFragment();
    const purpleStars = 80;
    const whiteStars = 30;

    for (let i = 0; i < purpleStars + whiteStars; i++) {
      const purple = i < purpleStars;
      const size = purple ? Math.random() * 2 + 1 : Math.random() * 1.5 + 0.5;
      const star = document.createElement("div");
      star.className = "star";
      star.style.width = star.style.height = size + "px";
      star.style.background = purple
        ? "rgba(124, 58, 237, " + (Math.random() * 0.5 + 0.2) + ")"
        : "rgba(255, 255, 255, " + (Math.random() * 0.3 + 0.1) + ")";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      const duration = purple ? Math.random() * 4 + 2 : Math.random() * 6 + 3;
      star.style.animationDuration = duration + "s";
      star.style.animationDelay = Math.random() * (purple ? 5 : 8) + "s";
      fragment.appendChild(star);
    }

    container.appendChild(fragment);
    return () => container.replaceChildren();
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
