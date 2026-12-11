---
name: Danish Rashidin’s notebook
description: A dark, type-led cover opens onto light sheets of project notes and real product captures.
colors:
  leaf: '#122e24'
  cover-rule: '#345344'
  cream: '#f4f1da'
  signal: '#cde781'
  paper: '#f1f3e9'
  surface: '#fcfdf7'
  ink: '#182922'
  muted: '#45564b'
  rule: '#acb8a9'
typography:
  display:
    fontFamily: Newsreader
    fontWeight: 400
    lineHeight: '0.99'
    letterSpacing: '-0.04em'
  body:
    fontFamily: system sans-serif
    fontWeight: 400
    fontSize: 17px
    lineHeight: '1.6'
---

# Design System: Danish Rashidin’s notebook

## Overview

**Creative North Star: “The notebook cover.”** Meet the engineer first. Open the notebook to see what he built, read his notes and find his email. The cover carries its argument in type; the bright sheets inside carry the evidence in words and pictures. The approved surface is [the Notebook direction](.impeccable/surfaces/pages-index-vue.md), in Hallmark’s Hedgerow material.

## Colors

Use cream ink on a deep leaf cover. Chartreuse marks the opening link and text selections, not headlines or statistics. The cover rules recede against the green. Inside, use dark ink on paper, muted green for supporting prose and one fine rule to separate entries. The profile uses the lighter surface. Product captures retain their own colors.

## Typography

Set the name, thesis and headings in **Newsreader**, roman, regular weight. Use the platform sans for introductions, native links, technology names and articles. An individual word in the thesis never changes face, weight or color.

- Cover: 64–154 px on wide screens, constrained by available height; 50–83 px on phones. Balance the two lines where space permits; let them reflow as type grows.
- Sheet titles: 42–84 px; feature titles: 26–42 px. Do not turn archive items into display posters.
- Prose: 17 px with 1.6 leading, 68ch maximum measure. Short introductions can grow to 23 px, with smaller 15 px source notes. Use sentence case, and no tracking on functional labels.

[Newsreader](https://github.com/productiontype/Newsreader) is copyright 2020 The Newsreader Project Authors. The local Latin 400 WOFF2 is the unaltered `newsreader-latin-400-normal.woff2` from `@fontsource/newsreader` 5.3.1. [SIL Open Font License 1.1](public/fonts/Newsreader-OFL.txt). No hosted font stylesheet or CDN is needed.

## Layout

The centered page is capped at 1520 px; shared gutters grow from 22 to 94 px. Keep the masthead, text, rules and the inside sheets on those same edges. The cover takes at least one small viewport height and may grow when the reader enlarges the text. Its masthead sits at the top; the thesis owns the middle; one sentence and the opening action sit across the foot rule.

At 704 px and below, place the action beneath the introduction. The picture spread changes from unequal 1.35:1 columns to a vertical reading order. Project rows become name, description, then source note. Each cover has its own aspect ratio: do not crop a control or stretch one image to match its neighbor. The archive is a list, independent of the selected spread.

## Elevation & Depth

Flat paper, no shadows. The change from cover to sheet and the lighter profile page supply the depth. Tight relationships use 8 or 16 px; unrelated sections use 56–96 px. One-pixel rules separate the index rows and frame the original captures without imitating a browser window.

## Shapes

Square image edges and plain text links. Only the chartreuse opening action is a pill. A small notched ribbon sits on the inside edge; it is decorative and is not another control.

## Components

- **Cover action.** “Open the notebook” is an anchor. Under ordinary motion preferences the cover rule draws once in 500 ms; reaching `#inside` marks the landing sheet with a 300 ms ribbon movement. Press feedback lasts 130 ms. All three use `cubic-bezier(.23, 1, .32, 1)`. Under reduced motion the final rule and bookmark are already present. No motion hides text, delays navigation or moves a neighbor.
- **Figure.** The image, its project link and its factual caption stay together. Where a project has a scope figure, a native disclosure gives its basis and links to the cited heading in the notes. A reported rebuild measurement is a separate, dated record, never a project scope claim.
- **Navigation.** A skip link precedes the masthead. Use native anchors and summaries, with an immediate 3 px keyboard ring and 4 px clearance. The narrow masthead keeps its links visible; no hamburger or drawer.
- **Article.** Show the actual title and cover, the supplied destinations, the assigned technologies in order and the complete write-up. Headings, links, lists and inline images keep the meaning of the original notes.

## Image provenance

These are Danish’s previously published portfolio assets, imported from the local catalogue. Cover ownership comes from the recorded project-to-media association; inline ownership comes from the relevant image block. No stock, generated or reference-mockup image ships. Captions and alt text live with the project in `content/projects/`.

| Local file under `public/media/projects/` | Published source / placement | Original asset | Pixels |
| --- | --- | --- | --- |
| `carmine-marketplace.png` | Carmine, project 1 cover | `Carmine.png` | 2510 × 1466 |
| `carmine-admin.png` | Carmine, “Carmine Admin” | `Screenshot 2024-02-06 211457.png` | 1842 × 950 |
| `carmine-bidding.png` | Carmine, “Carmine Bidding” | `Screenshot 2024-02-06 210201.png` | 1848 × 952 |
| `qmncteams-calculator.png` | QMNCTeams, project 2 cover | `QMNCTeam.png` | 2506 × 1479 |
| `sentry-apollo-graphql-link.png` | sentry-apollo-graphql-link, project 3 repository cover | `sentry-apollo-graphql-link.png` | 1200 × 600 |
| `carmineui-components.png` | CarmineUI, project 4 cover | `Capture-2024-02-09-120746.png` | 2466 × 1628 |
| `carmineui-storybook.png` | CarmineUI, “Documentation” | `Capture-2024-02-09-120917.png` | 2486 × 1596 |

`public/favicon.ico` is the retained 32 × 32 icon from the previous portfolio. The skill catalogue also preserves two local vector assets (`sentry.svg`, `strapi.svg`); the reader uses skill names, not badge graphics.

## Do’s and don’ts

Do keep the cover free of figures and project names. Do put the author’s evidence beside the relevant work, even after the selection is reordered. Don’t add synthetic metrics, proficiency rankings, status badges, stock photos or another decorative layer. Don’t hide a sheet pending JavaScript or rely on an animation to complete a reading action.
