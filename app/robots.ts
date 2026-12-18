import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Prospect demos carry other businesses' names: kept out of search.
      disallow: "/p/",
    },
  }
}
