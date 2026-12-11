# Danish Rashidin’s portfolio

The notebook is built from Git, not a CMS server. Edit project Markdown in `content/projects/` and its local images in `public/`. The notebook data selects projects for the homepage; removing a selection does not remove its archive entry. Preserve a published filename and `legacyId` when changing a title so bookmarks keep working.

## Edit and preview locally

Use Node 24 LTS (with native SQLite) and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the printed local homepage, then the Studio button at the lower left. Under **Content → Projects → Carmine → Page Settings**, edit **Caption**. Development Studio saves to the local file automatically; reload the reader to see the change. The `/_studio` sign-in URL is for production, not the local filesystem editor. Local editing needs neither GitHub sign-in nor D1 credentials. Do not expose the development server to the Internet. Commit the intended content and media together.

To exercise the production build without deploying or signing in:

```sh
pnpm build
pnpm deploy:check           # Wrangler dry run: package only
pnpm preview:worker         # local Worker, Static Assets and local D1
```

With the preview running, use its printed loopback origin:

```sh
PORTFOLIO_TEST_ORIGIN=http://127.0.0.1:8787 pnpm exec playwright test tests/worker.spec.ts
node --test tests/studio-access.test.mjs
node scripts/audit-projects.mjs --origin http://127.0.0.1:8787 --check
```

For the browser checks, install Chromium once with `pnpm exec playwright install chromium`. To refresh the published audit, use `--write` on a clean local production preview, review `content/audits/project-readability.json`, rebuild, restart the preview and run `--check` again. A dry run and a local audit do not establish that live GitHub publishing works.

`nuxt.config.ts` is the deployment source. Nitro generates Wrangler’s manifest and `.wrangler/deploy/config.json` during `pnpm build`; don’t edit or commit them. Keep `.env*`, `.dev.vars*`, `.data/`, `.nuxt/`, `.output/` and `.wrangler/` (including the local database) out of Git. No Strapi process, sibling checkout, or old API token is needed.

## Production setup — owner only

A single Worker, `portfolio-nuxt`, serves the prerendered notebook, archive, projects, and media from **Static Assets**. Studio, its auth callbacks, and server-side Content queries run on the Worker. Git is authoritative; D1 is the query index that Nuxt Content restores from the build. Production Studio commits edits to `danishrashidin/portfolio-nuxt` on `main`.

1. **Confirm the destination.** The [public repository metadata](https://api.github.com/repos/danishrashidin/portfolio-nuxt) lists `https://danishrashidin.com` as the site and `main` as the default branch. Before registration, confirm the Worker will actually serve this HTTPS origin (not `www`, a preview, or a redirect to another host). Set the build input `NUXT_PUBLIC_SITE_URL` if the canonical origin changes. Register a GitHub OAuth App with this homepage and the exact callback `https://danishrashidin.com/__nuxt_studio/auth/github`. For another confirmed origin use `https://<canonical-host>/__nuxt_studio/auth/github` instead.
2. **Choose the production D1 database.** In the intended Cloudflare account select (or explicitly authorize creating) the database and copy its real UUID. Set **`PORTFOLIO_D1_ID` in the Workers Builds environment** so both `pnpm build` and its deploy command see it. The built manifest binds this database as **`DB`**. Do not set a placeholder, and do not rely on Wrangler auto-provisioning. Local Wrangler uses a binding without an ID. The ID identifies a resource; it is not an OAuth credential.
3. **Set four encrypted Worker runtime secrets** under the Worker’s Settings → Variables and Secrets. Do not add these to build inputs, public Nuxt config, Git, or chat:

   | Name | Value |
   | --- | --- |
   | `NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID` | The GitHub OAuth App client ID. |
   | `NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET` | Its client secret. |
   | `NUXT_STUDIO_AUTH_SESSION_SECRET` | A stable, independently generated cryptographically random key, at least 32 characters. Do not reuse the OAuth secret. Rotating this key invalidates sessions. |
   | `NUXT_STUDIO_AUTH_GITHUB_MODERATORS` | **One** exact email as GitHub reports it for Danish (profile email or, if absent, primary email). No display name, spaces, or list. Don’t assume the public contact address is the OAuth email. |

   Missing or invalid settings close the production editor with a non-cacheable `503`; public pages still work. Studio authenticates through GitHub and compares the returned email against that one moderator. The repository is public, so Studio requests the public-repository scope rather than private-repository access. The owner must have write access and branch rules must permit the direct publish to `main`. No separate personal access token is needed.
4. **Connect the one production trigger.** In Workers Builds connect the GitHub integration to this repository and the `portfolio-nuxt` Worker. Select `main` as the production branch, repository root as the project directory, `pnpm build` as build command, and **`pnpm run deploy`** as deploy command. Include `run`: bare `pnpm deploy` is pnpm’s unrelated workspace packaging command. Set the Node/pnpm versions to match local development and disable non-production branch deployments. Do not also configure a Pages project, Actions deploy, deploy hook or second push trigger. The deploy script checks the D1 ID in the generated input before invoking Wrangler. Do not run it or change DNS without owner authorization. A failed build or rejected deploy does not replace the last successful release; that release continues serving, and the Git commit remains available to correct.

**Authorized live smoke test.** Sign in at `https://danishrashidin.com/_studio` using Danish’s account. Change a project caption and publish it with a clear message. Confirm the commit and changed file on GitHub `main`, the successful build and deployment for that commit, and the new caption in a fresh signed-out browser. Check that another account cannot enter Studio and that the public article remains readable. A login redirect is not a publish test. Do not perform this test before the owner authorizes deployment and the edit.

**Start on Free.** [Direct Static Asset requests](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) are free and unlimited. Studio and uncached server queries use [Workers allowances](https://developers.cloudflare.com/workers/platform/limits/) (100,000 requests/day, 10 ms CPU per invocation); [D1](https://developers.cloudflare.com/d1/platform/pricing/) includes 5 million rows read and 100,000 rows written per day, plus 5 GB total storage. [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) includes 3,000 minutes/month on Free. These are account allowances, not measured site usage. Check the linked limits and account usage before launch; exceeding Free limits can stop builds or queries. No paid plan or automatic upgrade is required or authorized.
