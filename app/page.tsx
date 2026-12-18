import { location, yearsExperience } from "@/constants/profile";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/",
  `Thant Zin Htet | Full-Stack Developer in ${location}`,
  `Thant Zin Htet is a full-stack developer based in ${location} with ${yearsExperience}+ years of experience and 30+ projects across websites, mobile apps and business software.`,
);

export { default } from "@/page/website/home/page";
