"use client";

import { Suspense, useEffect } from "react";
import { trackButtonPointer } from "@/lib/outline-button";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/footer";
import { GoogleAnalyticsPageView } from "@/components/google-analytics-page-view";
import { Navbar } from "@/components/navbar";
import { PageTransition } from "@/components/page-transition";
import { StarField } from "@/components/star-field";
import { useSectionReveals } from "@/hooks/use-section-reveals";
import { GA_MEASUREMENT_ID } from "@/constants/site";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");
  useSectionReveals(pathname);
  useEffect(() => {
    if (!isDashboard) return trackButtonPointer();
  }, [isDashboard]);

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <Suspense fallback={null}>
        <GoogleAnalyticsPageView measurementId={GA_MEASUREMENT_ID} />
      </Suspense>
      <StarField />
      <Navbar />
      <main className="site-motion-shell">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </>
  );
}
