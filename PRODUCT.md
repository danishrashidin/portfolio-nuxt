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
- Danish chooses the Selected projects and their reading order. The current selection is Carmine, CarmineUI and QMNCTeams, in that order. Reordering or emptying the selection never reorders or removes a project from All projects.
- Every page offers Projects, About and Email me in the navigation. On phones, Projects and About are in the Menu; Email me stays in the bar. Projects opens All projects and marks it as the current page there. About opens the homepage’s contact card. Danish’s name links home from other pages and returns to the top when it appears in the homepage bar as readers scroll.
- The first screen introduces Danish: a small Profile portrait alongside his name above “Building interfaces and the systems behind them.” “Email me” and “See the work” are the two immediate actions. No project list shares that first row at any width.
- Use only screenshots from Danish’s projects and his own portrait, which also appears in the contact card. The screenshot wall is decorative; app tours, captions and write-ups let readers inspect the work.
- Before asking readers to judge Featured projects, Working with me shows years since Danish’s start year, how many published projects readers can explore and how many distinct technologies those projects use. Each Strength pairs a short detail with links to the write-ups that show it. Danish can edit Strengths and their evidence in the Profile in Nuxt Studio. The Summary figures stay visible even without Strengths.
- Give every Selected project equal weight in Featured projects, in Profile order. More of my work lists the other projects and links to the full collection, naming the published count. “See the work” goes to Featured projects, or to More of my work when nothing is selected. When every project is selected, More of my work just offers the link to All projects.
- Put each project’s app tour and contributions on its own write-up, between the cover and the article text, when supplied.
- Store portfolio content in Git with Nuxt Content. Danish signs in to Nuxt Studio on his own domain and publishes directly to the production branch. A successful build makes the edit public; no pull request is required.
- Target Cloudflare Workers with Wrangler. Do not reintroduce an always-on Strapi service. A small recurring cost is acceptable only when Danish has seen its price and what it buys; no paid plan has been approved.

## Evidence on Hand

The local Strapi import in `../portfolio-cms/` has four published projects: Carmine, QMNCTeams, sentry-apollo-graphql-link, and CarmineUI. All four have a cover and a written entry. There are 17 published skills and no drafts in either collection. Carmine is a used-car marketplace with a back-office application; CarmineUI is the typed Vue 3 component library Danish built for Carmine.

The Carmine notes name three connected web apps: marketplace, Admin and Bidding. The QMNCTeams notes name two sites: the public calculator and its admin site. All projects counts published entries; none of these counts measures adoption, savings or business impact.

## Product Principles

- Show the work and make individual contributions clear where the source material supports them.
- Explain the work in plain language, with precise captions and links to the relevant write-up. Do not substitute a GitHub activity chart or self-rated skill badges for evidence.
- Distinguish work selected for attention from the complete record of public projects.
- Keep an existing project link useful when a project leaves the homepage.
- Let the owner correct the content without running a CMS server.
