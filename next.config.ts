import type { NextConfig } from "next";
import { SEASON_SLUGS, seasonShortPath } from "./src/content/seasons";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Short links for posts and printed pictures: /christmas opens /seasons/christmas. Temporary
  // (307) redirects, so browsers don't remember them if an address is ever needed for a page.
  async redirects() {
    return SEASON_SLUGS.map((slug) => ({
      source: seasonShortPath(slug),
      destination: `/seasons/${slug}`,
      permanent: false,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
