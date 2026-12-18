"use client";

import { useEffect, useState } from "react";
import { fallbackOverview, fetchPortfolioOverview } from "@/lib/portfolio-api";

export function usePortfolioOverview() {
  const [overview, setOverview] = useState(fallbackOverview);

  useEffect(() => {
    // GitHub Pages serves the exported profile without a portfolio API.
    if (
      process.env.NODE_ENV === "production" &&
      !process.env.NEXT_PUBLIC_API_URL
    ) {
      return;
    }

    const controller = new AbortController();
    fetchPortfolioOverview(controller.signal).then((data) => {
      if (!controller.signal.aborted) setOverview(data);
    });
    return () => controller.abort();
  }, []);

  return overview;
}
