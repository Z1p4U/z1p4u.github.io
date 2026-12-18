import type { Metadata } from "next";
import { Suspense } from "react";

import { ProjectDetailByQuery } from "@/app/project/detail/project-detail-by-query";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function ProjectDetailQueryPage() {
  return (
    <Suspense fallback={null}>
      <ProjectDetailByQuery />
    </Suspense>
  );
}
