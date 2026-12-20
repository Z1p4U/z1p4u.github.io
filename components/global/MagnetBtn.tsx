"use client";

import { type ReactNode, useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

type MagnetBtnProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  followTouch?: boolean;
};

export default function MagnetBtn({
  children,
  className,
  strength = 0.34,
  followTouch = false,
}: MagnetBtnProps) {
  // Magnetic pull intensity: increase `strength` for more movement, decrease for a subtler effect.
  const hitAreaRef = useRef<HTMLDivElement | null>(null);
  const magneticRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const hitArea = hitAreaRef.current;
    const magneticElement = magneticRef.current;
    if (
      !hitArea ||
      !magneticElement ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const xTo = gsap.quickTo(magneticElement, "x", {
      duration: 0.82,
      ease: "elastic.out(1.05, 0.34)",
    });
    const yTo = gsap.quickTo(magneticElement, "y", {
      duration: 0.82,
      ease: "elastic.out(1.05, 0.34)",
    });

    const reset = () => {
      xTo(0);
      yTo(0);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" && !followTouch) return;

      const rect = hitArea.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);

      // Touch can keep delivering moves after the finger leaves the button.
      if (Math.abs(x) > rect.width / 2 || Math.abs(y) > rect.height / 2) {
        reset();
        return;
      }

      xTo(x * strength);
      yTo(y * strength);
    };

    hitArea.addEventListener("pointermove", move);
    hitArea.addEventListener("pointerleave", reset);
    if (followTouch) {
      hitArea.addEventListener("pointerdown", move);
      hitArea.addEventListener("pointercancel", reset);
    }

    return () => {
      hitArea.removeEventListener("pointermove", move);
      hitArea.removeEventListener("pointerleave", reset);
      hitArea.removeEventListener("pointerdown", move);
      hitArea.removeEventListener("pointercancel", reset);
      reset();
    };
  }, [strength, followTouch]);

  return (
    <div ref={hitAreaRef} className={cn("inline-flex", className)}>
      <div ref={magneticRef} className="inline-flex will-change-transform">
        {children}
      </div>
    </div>
  );
}
