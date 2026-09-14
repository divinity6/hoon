import type { MetadataRoute } from "next";

/** /sample 은 배포 확인용이라 색인 제외 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/sample", "/api/"] },
    sitemap: "https://mum-mu.com/sitemap.xml",
  };
}
