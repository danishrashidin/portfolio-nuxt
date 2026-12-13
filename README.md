# Danish Rashidin’s portfolio

A Nuxt 4 and Nuxt Content site served by one Cloudflare Worker. Content lives in Git; Nuxt Studio edits it. Terms: [GLOSSARY.md](GLOSSARY.md). Visual system: [DESIGN.md](DESIGN.md). Audience and principles: [PRODUCT.md](PRODUCT.md).

```
app/                pages, components, composables, styles
content/            projects/*.md, profile.json, skills.json (edited in Studio)
public/media/       project and skill images
scripts/content.ts  build-time content checks; a broken reference fails the build
server/             Studio access guard
tests/              *.test.mjs (Node), *.spec.ts (Playwright against the local Worker)
wrangler.jsonc      Worker config
```

## Edit content

- A project is `content/projects/<slug>.md`; the filename is its URL. Keep a published filename when changing a title so bookmarks keep working. Numeric filenames are reserved for the four legacy addresses in `nuxt.config.ts`.
- `selectedPaths` in `content/profile.json` picks the homepage projects. Removing one does not remove it from All projects.
- Locally, `pnpm dev` opens Studio from the button at the lower left and saves straight to the files. It needs no GitHub sign-in or D1 credentials. Do not expose the dev server to the Internet. Commit content and media together.

## Run

Use Node 24 LTS and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm test                          # content checks and the Studio guard
pnpm build && pnpm preview:worker  # local Worker, Static Assets and local D1
pnpm test:e2e                      # with the preview running
pnpm deploy:check                  # Wrangler dry run
```

Install Chromium once for the browser tests: `pnpm exec playwright install chromium`. Set `PORTFOLIO_TEST_ORIGIN` if the preview is not on `http://127.0.0.1:8787`.

Production setup and deployment: [docs/deploy.md](docs/deploy.md).
