"use client";

import { useEffect, useRef } from "react";

export function GlassMark() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;

    let disposed = false;
    let stop: (() => void) | undefined;
    const canAnimate = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );

    async function syncMotion() {
      if (!canAnimate.matches) {
        stop?.();
        stop = undefined;
        return;
      }
      if (!element || stop) return;
      try {
        const { startScene } = await import("./glass-scene");
        if (disposed || stop || !canAnimate.matches) return;
        stop = startScene(element);
      } catch {
        // The static render stays visible if WebGL or the chunk is unavailable.
      }
    }

    void syncMotion();
    canAnimate.addEventListener("change", syncMotion);
    return () => {
      disposed = true;
      canAnimate.removeEventListener("change", syncMotion);
      stop?.();
    };
  }, []);

  return (
    <div className="glass-mark" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
