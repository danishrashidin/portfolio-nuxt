---
title: "QMNCTeams"
description: "A calculator to compare between different facilities for gold investment."
tagline: "Gold investment calculator and admin"
cover:
  src: "/media/projects/qmncteams-calculator.png"
  alt: "QMNCTeam calculator with gold purchase and sale prices and a facilities comparison."
  width: 2506
  height: 1479
skills:
  - firebase
  - nuxtjs
  - tailwind-css
  - typescript
  - html
  - vuejs
  - nodejs
caption: "The public calculator compares gold investment facilities. Its companion admin site manages who can use it."
scope:
  value: 2
  label: "sites in QMNCTeams"
  unit: "sites"
  basis: "The project notes name QMNCTeam, the public calculator, and QMNCAdmin, the back office for user management."
  sourceAnchor: "#what-is-it-about"
---

## What is it about?

This is my first production-deployed freelance application suite which includes two different sites, one being a public access calculator (named **QMNCTeam**) and another being a backoffice called as **QMNCAdmin** for User Management etc. This suite is made with Nuxt 3 as the web framework to utilise different rendering approaches.

### QMNCTeams

- Uses a mix of **SPA** and **SSR** to serve client-side authentication and proper SEO respectively, thanks to **Nuxt**!
- UI/UX design is being made by myself, with the help of **v0.dev,** an AI UI generator built by Vercel!.
- Utilises **Firebase Auth** to serve user authentication.
- Uses **NuxtUI** as its component library, because it's the quickest way to get it up and running, plus their forms support **Zod.**
- Uses **Zod** to validate data and form schema.

### QMNCAdmin

- Full SPA application because it a backoffice, hence easier development while trading SEO capabilities.
- Utilises **Firebase Admin SDK** to allow administration purposes.
- Includes RBAC (Role-based Access Control) to allow only Admin access.

## What have I learnt?

Working on a freelance job especially the first, I learnt that it is less systematic in terms of planning the development. This is because I am on my own, which means I have to think properly of which tech stack to use (evaluate pros and cons), how are the requirements going to be implemented, what are the trade-offs, and manual testing (although I can implement automation, but it's not worth the cost).
