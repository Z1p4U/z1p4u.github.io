import type { PortfolioProject } from "@/constants/types";

// Keep unpublished project records out of the public site's JavaScript bundle.
export const unpublishedProjects: PortfolioProject[] = [
  {
    title: "Internal Revenue Department (UI Template)",
    slug: "internal-revenue-department-ui-template",
    description:
      "UI template contribution for the Internal Revenue Department payment hub interface.",
    tech_stack: ["HTML", "CSS"],
    category: "Internal Template",
    source: "Netscriper Co., Ltd.",
    project_url: "https://uat-paymenthub.ird.gov.mm",
    is_published: false,
  },
];
