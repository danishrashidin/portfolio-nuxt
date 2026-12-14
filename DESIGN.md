---
name: Danish Rashidin’s portfolio
description: Danish introduces himself against his own screenshots, followed by Working with me, Featured projects, a smoked-glass project list and a portrait contact card on Hallmark’s Dusk slate.
colors:
  paper: 'oklch(17.5% 0.014 268)'
  paper-2: 'oklch(21% 0.016 268)'
  paper-3: 'oklch(25% 0.017 268)'
  ink: 'oklch(96% 0.006 75)'
  ink-2: 'oklch(85% 0.010 262)'
  muted: 'oklch(70% 0.016 262)'
  rule: 'oklch(30% 0.016 266)'
  light: 'oklch(100% 0 0)'
  shade: 'oklch(10% 0.022 268)'
  smoke: 'oklch(22% 0.018 268)'
  accent: 'oklch(77% 0.10 274)'
  accent-ink: 'oklch(19% 0.035 274)'
  accent-hi: 'oklch(84% 0.085 274)'
  focus: 'oklch(80% 0.10 274)'
  well: 'oklch(95.5% 0.008 75)'
  well-ink: 'oklch(21% 0.016 268)'
  well-muted: 'oklch(47% 0.016 265)'
  well-rule: 'oklch(87.5% 0.009 75)'
  card: 'oklch(99.5% 0.003 75)'
typography:
  display:
    fontFamily: 'Wix Madefor Display, ui-sans-serif, system-ui, sans-serif'
    fontWeight: 500
    lineHeight: '1.06'
    letterSpacing: '-0.022em'
  body:
    fontFamily: 'Wix Madefor Text, ui-sans-serif, system-ui, sans-serif'
    fontWeight: 400
rounded:
  card: '18px'
  inner: '10px'
---

# Design System: Danish Rashidin’s portfolio

## Overview

**Creative North Star: “The project index.”** Danish introduces himself in front of a wall of his own screenshots. A hiring manager can email him, scan the breadth of the work or inspect one app in detail. The [approved Hallmark Dusk direction](https://github.com/danishrashidin/portfolio-nuxt/issues/5) carries through All projects and the write-ups.

Use Tailwind v4 utilities in the Vue templates. The [stylesheet](app/assets/css/main.css) defines the Dusk theme, the glass, well and pill treatments, fonts, shared focus and anchor behavior, and the typography plugin’s Markdown treatment. See the [Tailwind decision](docs/adr/0001-tailwind-css-first-with-dusk-tokens.md) before adding styling conventions.

## Colors

Three steps of slate form the dark ground. On slate, use near-white ink for headings, softer ink for body text and muted text for descriptions and captions. Periwinkle is the only signal: primary actions, the chosen tour item, text selections and keyboard focus. Use a brighter tint on pill hover. No content calls for an apricot waiting state. On bone, switch to dark ink, muted slate text and a dark focus ring. Preserve the screenshots’ own colors in figures.

## Typography

Set headlines in **Wix Madefor Display** (500). The opening headline is 32 to 56 px on narrow screens and 64 px from 60rem, with a short, balanced measure. Section headings step from 34 to 44 px. Keep both in sentence case with tight leading.

Use **Wix Madefor Text** (400, 500 and 600) for introductions, body text, controls and the index. Leads are 19 px, project names 17 px and list details 13 px. Write-ups use 17 px text with 1.7 leading at a measure of up to 65ch. Request tabular numerals for Summary figures and Scope figures; don’t use monospaced labels or tracked capitals.

Copyright 2021 [The Wix Madefor Project Authors](https://github.com/wix/wixmadefor/). The Latin WOFF2 files are self-hosted from Fontsource 5.3.1 under the SIL Open Font License 1.1: [Display licence](public/fonts/WixMadeforDisplay-OFL.txt) and [Text licence](public/fonts/WixMadeforText-OFL.txt).

## Layout

Give the introduction the first row to itself at every width. A small circular portrait sits beside Danish’s name, followed by the headline, intro and actions with gaps of 24, 24 and 40 px. From 60rem the row fills at least one small viewport height; on narrow screens it takes its content height, with compact action pills that fit side by side at 320 px. Leave 64 px between the end of the Introduction and Working with me, then follow with Featured projects, More of my work, the contact card and the footer.

The homepage content spans at most 84rem inside a 90rem frame, with 24 px side padding on narrow screens and 48 px on wide screens. All projects and the write-ups use an 84rem frame. Use the Hallmark spacing steps (2, 4, 8, 12, 16, 24, 40, 64, 96 and 144 px): small gaps group a caption with its image, while 96 or 144 px separates major sections.

## Elevation & Depth

Use smoked glass for the fixed navigation, project list, tour pane and write-up figures and facts. A lit top edge and soft dark shadow distinguish the surface from the ground. Apply 22 px backdrop blur only where supported; use solid smoke when blur is unavailable or the reader requests reduced transparency. Behind Featured project covers, use bone as a flat, unframed backdrop; only the near-white image mount casts a shadow. The near-white contact card sits directly on slate with a soft dark shadow.

## Shapes

Give the contact card and the bone wells behind the Featured project covers 18 px corners. Give inner frames 10 px corners. Keep screenshots proportional and controls pill-shaped. The circular portrait and project initials identify people and entries; the small technology chips are labels, not buttons.

## Components

- **Navigation and actions.** A skip link precedes the fixed, centered glass pill named “Site navigation”. Danish’s name links home from other pages. On the homepage, it slides and fades into the pill as the portrait-and-name row passes under the bar on phones, or after the row leaves the viewport on wider screens. The hidden link is out of the tab order and accessibility tree, and it becomes fully visible if reached by Tab during the reveal. It links back to the top and stays visible under reduced motion or without scroll-linked animation. Projects (folder) opens All projects and is marked current there; About (user) leads to the homepage’s contact card. Inside the pill, the first and last controls sit 8 px from its edges, so the homepage pill is balanced while the name is hidden. Below 40rem, the pill spans the screen with 12 px side insets and 16 px before the name. On the homepage it starts out hugging Email me and Menu at the right edge, then grows leftward to full width as the name arrives, so those two controls never move; under reduced motion or without scroll-linked animation it is full width from the start. Email me stays next to the Menu button, a hamburger icon named “Menu” for assistive technology that turns into a close icon while open. It opens a glass panel with labelled Projects and About links below the pill and as wide as it where anchor positioning is supported, even without JavaScript. The page stays still while the menu is open. Browsers without popover support show the panel without a Menu button. Keep the pill on one line down to 320 px. “See the work” and “Skip to the work” focus Featured projects, or More of my work when nothing is selected. Allow 96 px of scroll clearance and give controls an immediate 2 px focus outline with 2 px clearance.
- **Action icons.** Put the mail icon and brand marks before their labels, and arrows after: down for “See the work”, right for “Read the write-up” and “Explore all N projects”, and external-link arrows for “Visit project” and “View source”. Lead “Live site” with a globe and “Open source” with a branch. Keep the labels visible and hide the decorative icons from assistive technology. Icons use the label’s text color, including on bone and during hover and focus.
- **Screenshot wall.** Arrange the distinct Project covers, part screenshots and inline write-up images in three angled columns. On wide screens the wall fills the introduction from top to bottom; its slate veil is opaque behind the text and lighter on the right. Keep the wall and its repeated images hidden from assistive technology. It carries no information required to navigate.
- **Working with me.** Follow the heading and short description with the three Summary figures, stacked on narrow screens and in one row from 60rem. Show years building for the web since the Profile’s start year, the published project count (linked to All projects), and the number of distinct technologies those projects use. Below, show lightly outlined Strengths in one column on narrow screens and two from 60rem. Give each a title, a sentence of detail and “Seen in” links to its cited write-ups in Profile order. With no Strengths, keep the figures.
- **Summary figure motion.** Serve final values, then correct the years figure using the browser’s current year. With JavaScript and motion allowed, count from zero for 900 ms with an ease-out on the row’s first viewport entry. Reserve the final width and keep only the final value and label available to assistive technology. Reduced motion keeps the figures still. Scope figures never count up.
- **Projects list.** Each row leads with a small cover thumbnail marked with the project’s initial, followed by a linked title and a short tagline (or description). The title link opens the write-up from anywhere in the row, and its keyboard focus ring outlines the whole row. Show “Live site” when a live destination exists, otherwise “Open source” when a source link exists. Omit status when neither is supplied. Show the Scope figure and short unit where available; its note opens separately and links to the cited write-up heading. All projects uses this list at full width beneath the published count.
- **Featured projects.** Give every Selected project the same card in Profile order. Use three equal columns from 60rem regardless of selection size, and stack the cards below. Put the cover on a bone well, followed by the linked title, tagline or description, and “Read the write-up”. Click anywhere on the card to open the write-up without adding a tab stop. The Scope note, when supplied, opens in place and links to the cited write-up heading. Hovering the card scales the cover and moves the action arrow; reduced motion keeps both still. The section description names the selection size; omit the section when nothing is selected.
- **More of my work.** Reuse the Projects list rows for projects that aren’t selected, in All projects order. Follow them with “Explore all N projects”, naming the total published count. When every project is selected, show only the link.
- **Contact.** The near-white card holds the Profile’s portrait if supplied, name, role, city, a prominent email address and the GitHub and LinkedIn links. Its links use a dark keyboard focus ring. From 60rem, put the heading on the left and the card on the right, vertically centred against the heading and no wider than 32.5rem. Below 60rem, stack the heading above the card and give the card the full content width with 24 px of inner padding. Close with the name, city and “Screens from my own projects”.
- **Write-up.** Pair the title and summary with only the supplied destinations. Put the cover and caption in glass. Between the cover and article text, show the app tour when the project has parts and a ruled list when it has contributions. In the tour, native buttons mark the chosen app and reveal its one-line description; the screenshot changes in a stable glass frame. Without script, every app’s name and description appears beside the first screenshot, with no app-switch controls. The facts panel holds the Scope figure disclosure when available and the technologies in their assigned order. Keep the complete Markdown text, links, lists and inline images. A cited heading takes a periwinkle bar as well as the signal color.

## Motion

- **Page transitions.** Pages cross-fade in about 220 ms. When a reader opens a write-up, the project’s cover and title travel from the Featured project card or list row into the article; going back reverses the move. Only the card or row carries that project across, not other links to it. Navigation, focus and route announcements work as usual. Browsers without view transitions navigate without animation.
- **Introduction.** The portrait scales in gently and the name rises into place. The headline arrives word by word, fading in, rising and sharpening from a slight blur; the intro and actions rise and fade in next. Each entrance eases out over about 600 ms and the sequence finishes in about 1.1 s. It starts on load without waiting for JavaScript and stays still under reduced motion.
- **Scroll reveals.** Strengths, Summary figures, Featured project cards and More of my work rows fade in and rise as they enter the screen, finishing 30% of the way through their entry. Focused content stays visible. Browsers without scroll-driven animation show everything without a reveal.
- **Hover and press.** Action arrows move 2 px, Project covers scale to 1.015 inside their frames, and pressed pills shrink to 0.97. Hovering a Projects list row adds a soft light tint with the inner radius, scales its cover and underlines its title without changing the text colour. Pressing a row does not shrink it. Feedback takes 150–180 ms and leaves neighbouring elements in place.
- **Phone menu.** The panel settles down from the pill, fading in while it drops 8 px and grows from 96% scale at its top-right corner over 240 ms; it leaves in 140 ms. The Menu icon rotates into a close icon. Reduced motion keeps only the fade and swaps the icons without turning.

The Screenshot wall loops seamlessly at every width, taking about 90 seconds per pass. The middle column moves against the outer two. Keep the wall and all other motion still under reduced motion.

## Image provenance

The project images are Danish’s previously published portfolio assets, imported from the local catalogue. Cover ownership comes from the recorded project-to-media association; inline ownership comes from the relevant image block. The wall, figures and inline write-up images offer a same-basename WebP when one ships alongside the PNG. An editor can publish the PNG alone; readers then receive the original. Project captions and alt text live in `content/projects/`.

| Local file under `public/media/projects/` | Published source / placement | Original asset | Pixels |
| --- | --- | --- | --- |
| `carmine-marketplace.png` | Carmine, project 1 cover | `Carmine.png` | 2510 × 1466 |
| `carmine-admin.png` | Carmine, “Carmine Admin” | `Screenshot 2024-02-06 211457.png` | 1842 × 950 |
| `carmine-bidding.png` | Carmine, “Carmine Bidding” | `Screenshot 2024-02-06 210201.png` | 1848 × 952 |
| `qmncteams-calculator.png` | QMNCTeams, project 2 cover | `QMNCTeam.png` | 2506 × 1479 |
| `sentry-apollo-graphql-link.png` | sentry-apollo-graphql-link, project 3 repository cover | `sentry-apollo-graphql-link.png` | 1200 × 600 |
| `carmineui-components.png` | CarmineUI, original project 4 cover; now inline in the write-up | `Capture-2024-02-09-120746.png` | 2466 × 1628 |
| `carmineui-storybook.png` | CarmineUI, “Documentation”; now also the cover and selected figure | `Capture-2024-02-09-120917.png` | 2486 × 1596 |

`public/media/profile/portrait.webp` is a 320 × 320 face-and-shoulders crop of the photograph Danish supplied, shown in the introduction and contact card. The crop excludes the street, vehicles and number plates; the WebP was re-encoded with metadata stripped. Its path, dimensions and alt text belong to the Profile in `content/profile.json`.

`public/favicon.ico` is the retained 32 × 32 icon from the previous portfolio. The skill catalogue also preserves two local vector assets (`sentry.svg`, `strapi.svg`); the reader uses skill names, not badge graphics.

## Do’s and don’ts

Do introduce Danish before asking the reader to choose a Project. Pair claims with a screenshot or a link to the relevant passage. Don’t turn a Scope figure into an impact claim, add self-rated skills, or substitute stock photography, generated visuals or reference mockups for Danish’s work. Don’t hide content until JavaScript runs or rely on motion to complete navigation.
