# pdeszynski.github.com

Personal site, built with [Astro](https://astro.build) and published at
[pdeszynski.github.io](https://pdeszynski.github.io/).

```sh
pnpm install
pnpm dev      # local dev server
pnpm build    # build to docs/
pnpm preview  # preview the build
```

## Publishing

GitHub Pages serves the committed `docs/` folder on `master`. To publish a
change, run `pnpm build`, commit `docs/` with it, and merge to `master`.
