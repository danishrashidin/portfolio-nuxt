---
title: "Carmine"
description: "A used-car marketplace suite with full-fledged back-office webapp"
tagline: "Used-car marketplace and back office"
cover:
  src: "/media/projects/carmine-marketplace.png"
  alt: "CarMine’s “Sell your car with ease” homepage, with the vehicle valuation form beside a car."
  width: 2510
  height: 1466
skills:
  - vuejs
  - tailwind-css
  - typescript
  - graphql
  - javascript
  - sentry
  - html
  - nodejs
  - hasura
  - websocket
liveUrl: "https://carmine.my"
featureHeading: "Carmine, across three apps"
caption: "The marketplace’s valuation form is the public face of Carmine. I led the front-end work across the marketplace, Admin and Bidding."
parts:
  - name: "Marketplace"
    line: "Used-car catalogue, bookmarks and appointment booking."
    screenshot:
      src: "/media/projects/carmine-marketplace.png"
      alt: "CarMine’s “Sell your car with ease” homepage, with the vehicle valuation form beside a car."
      width: 2510
      height: 1466
  - name: "Admin"
    line: "Full management features, from users to bidding."
    screenshot:
      src: "/media/projects/carmine-admin.png"
      alt: "Carmine Admin dashboard for users, appointments and vehicle sales"
      width: 1842
      height: 950
  - name: "Bidding"
    line: "Real-time bidding on listed vehicles, with bid approvals and histories."
    screenshot:
      src: "/media/projects/carmine-bidding.png"
      alt: "Carmine Bidding history with vehicle listings and bid prices"
      width: 1848
      height: 952
contributions:
  heading: "What the lead role covered"
  items:
    - label: "Leading the team"
      detail: "Planning, task management, architecture docs and code review"
    - label: "Building the apps"
      detail: "Vue 3, TypeScript, Pinia and Tailwind, from start to maintenance"
    - label: "Shared libraries"
      detail: "CarmineUI and client-auth, typed and reused across projects"
    - label: "Real-time data"
      detail: "GraphQL integrations and WebSockets"
    - label: "Platform services"
      detail: "Auth0, Sentry error monitoring and Prismic CMS"
    - label: "Past the front end"
      detail: "Schema changes alongside the backend, with Hasura and Google Cloud Functions"
scope:
  value: 3
  label: "connected web apps"
  unit: "apps"
  basis: "The marketplace handles listings and bookings. Carmine Admin manages the back office, and Carmine Bidding handles live vehicle bids."
  sourceAnchor: "#what-is-it"
---

## What is it?

[Carmine](https://carmine.my/) is a used-car marketplace that is starting up as a digitalized platform of it's parent company. The main website consists of features such as used-car catalog, bookmarking, appointment booking and more. This webapp is also connected to two other webapps, called Carmine Admin and Carmine Bidding.

#### Carmine Admin

![Carmine Admin dashboard for users, appointments and vehicle sales](/media/projects/carmine-admin.png "Screenshot 2024-02-06 211457.png"){width="1842" height="950"}

Carmine Admin provides full management features, from User Management to Bidding Management.

#### Carmine Bidding

![Carmine Bidding history with vehicle listings and bid prices](/media/projects/carmine-bidding.png "Screenshot 2024-02-06 210201.png"){width="1848" height="952"}

Carmine Bidding provides real-time bidding functionalities to listed vehicles. Includes bid approvals and histories for users.

## Tech

This application is written in :-

1. Vue 3 (Typescript)
2. TailwindCSS
3. Pinia (State Management)
4. Sentry (Error Monitoring)
5. Auth0 (Authentication)
6. GraphQL over HTTP and WebSocket

## How did I contribute?

Since my team was small (since it's a startup), I was the front-end lead of the team. As a front-end lead, I..

1. **Built and lead** several projects with Vue3 (TypeScript), Pinia, and Tailwind from start to maintenance includes **task management**, **planning** and **documenting** system architecture and workflow, **reviewing** other developers work.
2. Provide inputs to improve our **web user experience** (UX).
3. Created multiple fully/partially typed libraries in TypeScript to be shared across all projects. i.e CarmineUI, client-auth etc.
4. Created **responsive** layouts.
5. Implemented **GraphQL** integrations, **WebSockets** for real-time interactions.
6. Implemented **authentication services** with Auth0.
7. Implemented **error monitoring** with Sentry.
8. Implemented **CMS** with Prismic.
9. Experienced with **webhooks/serverless functions** for related integrations such as MailerLite for email subscriptions. i.e Auth0 Actions

Although I lead the front-end team, I sometimes helped the backend developer in making schema changes.

## Challenges

#### Sentry-GraphQL Integration

Included in the suite, is **Sentry** to monitor any issues from the development environment during testing phases to production. There were issues where GraphQL error is not being picked up properly by Sentry's default exception catch, so I had to make my own Apollo Link to include the queries and variables that's causing the error into Sentry. Hence, I was able to know what queries or variables went wrong in it's integration.

#### Backend Schemas

I developed the webapp as a front-end developer for more than a year. As a front-end lead, I understood most of the things happening from the front-end code to the backend architecture. Although my job scope was making the front-end part of the webapp, I opt to include myself more on the backend, because I wanted to, at least I can try something new. So this is very new to me, but that didn't stop me to learn new things such as Hasura, Google's Cloud Functions. I believe that every great developer has the ability to learn new things on-the-fly!
