import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://mum-mu.com/", changeFrequency: "monthly", priority: 1 },
    { url: "https://mum-mu.com/perf/timeline", changeFrequency: "monthly", priority: 0.8 },
  ];
}
