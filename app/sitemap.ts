import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 }];
}
