# Portfolio rebuild: Notebook cover

## Intent

A hiring manager should recognize Danish Rashidin as a Senior Software Engineer, see what he personally contributed, and be able to email him. Danish should be able to correct a project on his own site without maintaining Strapi. [Product brief](../../../PRODUCT.md) · [portfolio terms](../../../GLOSSARY.md).

## Choices made

- **Opening:** Notebook cover, not a project-first proof sheet, selectable project atlas, or conventional résumé and thumbnail grid. The earlier approaches exposed the work quickly but put a project ahead of its author. The full-height, type-led cover gives the reader a reason to continue.
- **Delivery:** one hybrid Cloudflare Worker deployment. Prebuild the public portfolio; keep the server routes Studio needs. A static export alone would require local-only editing or a separate editor service. Request-time rendering throughout would use Worker execution for content that changes only on publish.
- **Publishing:** protected Studio on Danish’s domain commits directly to the production branch; a successful build makes the change public. A review branch would add a merge to every solo edit. Git is authoritative. D1 is the deployed Content query index, not another authoring database.

## What a reader sees

- **Home `/`:** a deep leaf-green cover, cream serif headline “The interface is only half the story.”, Danish’s name, role and Kuala Lumpur, email link, and “Open the notebook”. No project names, screenshots or figures in the opening viewport. The link is a real in-page anchor; ordinary scrolling works too.
- **Inside the cover:** Carmine followed by CarmineUI, with real local imagery and captions explaining the relationship between the three-app marketplace suite and the typed Vue library Danish built. These are separate projects, not two copies of the same article. A brief profile says he started working professionally in software in 2022. Email is the primary contact; retain GitHub and LinkedIn, not WhatsApp.
- **Archive `/projects`:** every published project once, including selected ones. Render a legible list with a short description and a direct page link. Derive its count from the same collection. No activity heatmap, proficiency scores, filler cards or invented business metrics.
- **`/projects/<slug>`:** real title, description, full write-up, ordered technology labels, cover and inline media, and any supplied live/source links. Don’t synthesize missing links or force short entries into a case-study template. A missing project is a real 404. Preserve old `/projects/1` through `/projects/4` with permanent redirects to their matching projects; never resolve a missing ID to the homepage.

## Motion and evidence

Keep the accepted cover’s composition. A fine cover rule draws once on entrance. Opening the notebook marks the landing section with a short ribbon movement; the link navigates immediately. Pressure or hover feedback must not move layout. Use CSS, not a timeline dependency. Reduced-motion readers get the finished rule and bookmark without movement, and all text, numbers, links, and source disclosures work without JavaScript.

Use **3 connected Carmine web apps** (marketplace, Admin, Bidding) and **2 sites in QMNCTeams** (public calculator, admin) next to the relevant projects. The full archive initially contains **4 published entries**; do not present that as Danish’s career total. Explain what each figure counts in text or a native disclosure linking to the project notes. No ticking counters, inferred time savings, or analytics claims.

Publish one distinct, dated **portfolio rebuild audit** below the cover. Enumerate the expected public project files from Git, not links discovered by crawling working pages. On the local production Workers build with JavaScript disabled, no Strapi process/credentials, and the retired origin unavailable, request each canonical URL. A pass requires the correct 200 page, project-specific title and write-up readable in the initial HTML, its local cover readable, and no dependency on the retired CMS. Record the real numerator, denominator, date, tested paths, method and per-path results. Display the result with a visible route to that evidence. Never backfill a success number from the number of content files, divide by only the successes, or describe a local audit as a production traffic measurement. If the archive changes, the earlier result stays explicitly historical until retested. Run the final packaged site again after incorporating the report.

## Content and migration

- Use typed Nuxt Content page entries for projects and editable data for profile/contact, the ordered list of selected project references, and skills. Keep source text, figures, captions and selection in Git, not in Vue templates. Selection is a list of references to existing projects: removing one changes homepage placement only. Reject missing/duplicate selections in a build; an empty selection leaves the archive accessible without manufacturing a feature.
- Read only the author’s local Strapi import. The verified source has four published projects, seventeen published skills, and no project or skill drafts. Migrate published records and their relations, not admin tables, environment files, backups or unreferenced uploads. Preserve all published skill records; only assigned skills label public project pages. A skill tag is not evidence of proficiency.
- Keep the numeric legacy ID and a stable unique slug for each migrated project. Preserve paragraph/heading hierarchy, lists, links, inline formatting, images and image descriptions from Blocks as Markdown or supported MDC. Resolve media through their actual recorded associations, copy the needed originals to repo-owned public media, and rewrite inline URLs, including old absolute upload URLs. Do not guess cover ownership from filenames or persist Strapi’s old host. If a required source asset is unavailable, flag that record rather than substituting stock imagery.
- Do not require `../portfolio-cms/`, a running Strapi process, or its credentials to install, build, edit or deploy the finished portfolio. Studio edits local files in development; the production editor publishes to `danishrashidin/portfolio-nuxt`, branch `main`.

## Hosting and ownership

Use pnpm and current **stable, mutually supported** Nuxt, Nuxt Content, Nuxt Studio, Vue and Wrangler releases; commit their resolved lockfile. Remove obsolete GraphQL/Strapi, contribution chart and styling dependencies when their last consumers disappear. Keep the app small enough to try the Workers Free limits first. No paid plan, cloud resource, DNS change or production deployment is approved by this design.

Build with `nuxt build` and the supported Workers Nitro preset. Serve prerendered home, index, project HTML, and repo media via Workers Static Assets; keep Studio, its auth callbacks, and required server queries backed by the Worker. Use the documented D1 binding for server-side Nuxt Content. Define Wrangler configuration once, without fabricated IDs or committed credentials, and support a local binding plus an explicit production binding. Connect Workers Builds to pushes on `main` for production rather than configuring two competing deployment paths.

GitHub OAuth must restrict editor access to Danish, not merely allow every GitHub login. Keep the OAuth secret and any session secret server-only; local development editing must not bypass production authentication. Fail closed when production auth/owner configuration is incomplete. Record the exact callback origin, binding, secret names, and one-time Git connection steps in the README; never ask for secret values in chat. Validate local editing and a Wrangler dry run locally. A live OAuth/publish/redeploy smoke test is distinct and requires the owner’s authorized production configuration.

## File-level scope

Replace the legacy `pages/`, `app.vue`, portfolio `components/`, and Tailwind styling with the new Nuxt application surface. Migrate every affected caller before removing the old project routes, `server/api/{projects,skill,github}`, `queries/`, chart/Strapi types and obsolete presentation helpers. Keep unrelated user changes. Add `content.config.ts`, `content/`, repo-owned project media, the audit/check tooling, and deployment configuration. Update `nuxt.config.ts`, package manifests/lockfile, ignores for local secrets and transient artifacts, and the operational README. The sibling CMS and its database remain untouched.

## Release checks

Compare the imported entries, ordered relations, full bodies and covers against the source. Verify inline images are local, the selected pair is ordered correctly, all four old links reach the right canonical pages, and unknown paths return 404. Test cover layout at 320, 390 and 1280 px, keyboard navigation, source disclosures, reduced motion, and the no-JavaScript audit on the actual Worker preview. Confirm the public build has no runtime Strapi dependency or client-side credentials. Test the editor and its public/private boundary independently of the public pages. Treat successful dry-run packaging as packaging evidence, not a production publishing test.

Builder choices: component boundaries, exact collection file layout, self-hosted fonts matching the accepted cover, and the simplest accessible implementation of these checks. Not in scope: a résumé download, blog, analytics dashboard, new live GitHub activity integration, content approval workflow, or production cutover without authorization.
