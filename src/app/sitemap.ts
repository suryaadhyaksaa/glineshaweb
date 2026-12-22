import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  "",
  "/about",
  "/history",
  "/structure",
  "/services",
  "/learning",
  "/achievements",
  "/activities",
  "/gallery",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://glinesha.org";
  const now = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}