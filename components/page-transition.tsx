"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { InitialHomeLoader } from "@/components/initial-home-loader";
import { routeLabels } from "@/constants/site";
import {
  prefersReducedMotion,
  usePageScrollLock,
} from "@/hooks/use-page-scroll-lock";
import { getPortfolioProjectBySlug } from "@/lib/portfolio-projects";

type PageTransitionProps = {
  children: ReactNode;
};

function getRouteLabel(pathname: string): string {
  const knownLabel = routeLabels[pathname];
  if (knownLabel) return knownLabel;

  const projectSlug = pathname.match(/^\/project\/([^/]+)\/?$/)?.[1];
  return projectSlug
    ? (getPortfolioProjectBySlug(projectSlug)?.title ?? "Page")
    : "Page";
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const label = getRouteLabel(pathname);
  const previousPathnameRef = useRef(pathname);
  const [isHydrated, setIsHydrated] = useState(false);
  const [showIntro, setShowIntro] = useState(pathname === "/");
  const [showTransition, setShowTransition] = useState(false);
  const isMotionBlocking = showIntro || showTransition;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsHydrated(true);
      if (prefersReducedMotion()) {
        setShowIntro(false);
      }
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  usePageScrollLock(isMotionBlocking, showIntro && pathname === "/");

  useEffect(() => {
    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;

    if (showIntro || prefersReducedMotion()) {
      return;
    }

    const startTimer = window.setTimeout(() => {
      setShowTransition(true);
    }, 0);
    const endTimer = window.setTimeout(() => {
      setShowTransition(false);
    }, 760);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname, showIntro]);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
  }, []);

  const overlay = (
    <>
      {showIntro && <InitialHomeLoader onDone={handleIntroDone} />}
      <span className="page-motion-fake-scrollbar" aria-hidden />
      {showTransition && (
        <div key={pathname} className="route-transition-veil" aria-hidden>
          <span className="route-transition-label">{label}</span>
        </div>
      )}
    </>
  );

  return (
    <>
      {isMotionBlocking &&
        (isHydrated ? createPortal(overlay, document.body) : overlay)}
      <div key={`page-frame-${pathname}`} className="page-transition-frame">
        {children}
      </div>
    </>
  );
}
