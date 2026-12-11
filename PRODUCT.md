# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engineering hiring managers are the primary readers. They want to understand Danish Rashidin’s personal contribution to a project and decide whether to contact him about a role. Danish edits and publishes the portfolio himself.

## Product Purpose

Give a hiring manager a short path from a piece of work to the person who built it. Email is the next step when the work is relevant.

## About Danish

Danish is a Senior Software Engineer in Kuala Lumpur. His first professional software engineering job was in 2022; he has at least four years of experience. Use the start year rather than a counter that will go stale. Email is the public contact, with GitHub and LinkedIn as supporting links. Do not publish the WhatsApp number.

## Capabilities and Constraints

- Keep previously public projects accessible, including their existing links. A project may be useful even without a long case study.
- Danish chooses which projects appear on the homepage; the archive still contains all public projects. The launch selection is Carmine and CarmineUI. Introduce Danish before showing either project.
- The approved Notebook cover opens with “The interface is only half the story.” Figures and project names belong inside the notebook, not in the opening header. Motion marks the transition into the work; it may not delay or hide the text.
- Store portfolio content in Git with Nuxt Content. Danish signs in to Nuxt Studio on his own domain and publishes directly to the production branch. A successful build makes the edit public; no pull request is required.
- Target Cloudflare Workers with Wrangler. Do not reintroduce an always-on Strapi service. A small recurring cost is acceptable only when Danish has seen its price and what it buys; no paid plan has been approved.

## Evidence on Hand

The local Strapi import in `../portfolio-cms/` has four published projects: Carmine, QMNCTeams, sentry-apollo-graphql-link, and CarmineUI. All four have a cover and a written entry. There are 17 published skills and no drafts in either collection. Carmine is a used-car marketplace with a back-office application; CarmineUI is the typed Vue 3 component library Danish built for Carmine.

The Carmine notes name three connected web apps: marketplace, Admin and Bidding. The QMNCTeams notes name two sites: the public calculator and its admin site. Count published entries for the archive; none of these counts measures adoption, savings or business impact.

For a measured outcome, audit the portfolio rebuild with JavaScript disabled and Strapi offline. Report the actual number of readable public project pages out of the full set tested, the date, and the method. Do not publish a result inferred from the design.

## Product Principles

- Show the work and make individual contributions clear where the source material supports them.
- Use the voice of an engineering notebook: explain the work in plain language, with real project imagery and precise captions. Do not substitute a GitHub activity chart or self-rated skill badges for evidence.
- Distinguish work selected for attention from the complete record of public projects.
- Keep an existing project link useful when a project leaves the homepage.
- Let the owner correct the content without running a CMS server.
