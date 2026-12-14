import type { MetadataRoute } from "next";
import { SITE_DOMAIN } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_DOMAIN;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
