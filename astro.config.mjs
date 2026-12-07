import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://pdeszynski.github.io",
  // GitHub Pages serves this folder from master, so the build is committed.
  outDir: "./docs",
});
