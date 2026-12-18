"use client";

import { useEffect, useState } from "react";
import { fallbackOverview, fetchPortfolioOverview } from "@/lib/portfolio-api";

export function usePortfolioOverview() {
  const [overview, setOverview] = useState(fallbackOverview);

  useEffect(() => {
    const controller = new AbortController();
    fetchPortfolioOverview(controller.signal).then((data) => {
      if (!controller.signal.aborted) setOverview(data);
    });
    return () => controller.abort();
  }, []);

  return overview;
}
