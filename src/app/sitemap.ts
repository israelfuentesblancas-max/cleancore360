import type { MetadataRoute } from "next";
import { site } from "./site";

const indexablePaths = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return indexablePaths.map((path) => ({ url: new URL(path, site.url).href }));
}
