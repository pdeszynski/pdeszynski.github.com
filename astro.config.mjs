import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://piotrdeszynski.com",
  // GitHub Pages serves this folder from master, so the build is committed.
  outDir: "./docs",
  integrations: [sitemap()],
});
