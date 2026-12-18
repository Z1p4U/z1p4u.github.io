import {
  fallbackExperiences,
  fallbackProfile,
  fallbackServices,
  fallbackSkills,
} from "@/lib/portfolio-data";
import axiosInstance from "@/constants/axios";
import { endpoints } from "@/constants/endpoints";
import type { ApiEnvelope } from "@/constants/types";
import { getFeaturedPortfolioProjects } from "@/lib/portfolio-projects";

export const fallbackOverview = {
  profile: fallbackProfile,
  featured_projects: getFeaturedPortfolioProjects(),
  services: fallbackServices,
  skills: fallbackSkills,
  experiences: fallbackExperiences,
};

export async function fetchPortfolioOverview(signal: AbortSignal) {
  try {
    const response = await axiosInstance.get<
      ApiEnvelope<typeof fallbackOverview>
    >(endpoints.PORTFOLIO, { signal });
    return response.data.data;
  } catch {
    return fallbackOverview;
  }
}
