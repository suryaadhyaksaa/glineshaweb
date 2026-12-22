import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GLINESHA — Komunitas Digital & Kolaborasi",
    short_name: "GLINESHA",
    description:
      "Komunitas kolaboratif multidisiplin untuk pengembangan talenta, proyek digital, dan pembelajaran berkelanjutan.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090D",
    theme_color: "#08090D",
    orientation: "portrait-primary",
    lang: "id",
  };
}