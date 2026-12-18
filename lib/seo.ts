import type { Metadata } from "next";

export const siteUrl = "https://z1p4u.github.io";

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  image?: string | null,
): Metadata {
  const url = new URL(path, siteUrl).href;
  const preview = image
    ? { url: image, alt: title }
    : {
        url: "/portfolio-preview.png",
        width: 1200,
        height: 630,
        alt: "Thant Zin Htet, full-stack developer",
      };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Thant Zin Htet Portfolio",
      url,
      title,
      description,
      images: [preview],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [preview],
    },
  };
}
