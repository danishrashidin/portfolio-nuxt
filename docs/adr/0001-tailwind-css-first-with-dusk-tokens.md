# Style with Tailwind CSS v4, configured in the stylesheet, with the Dusk tokens as the only theme

All styling is Tailwind utilities written in the Vue templates, so there is one convention and no hand-written component CSS. Tailwind v4 runs through `@tailwindcss/vite` and is configured only in `app/assets/css/main.css`: no `tailwind.config` file and no Nuxt Tailwind module. The Dusk design is the only theme, so a stray default colour or font cannot reach the page.

The stylesheet holds only:

- Hallmark's header notes and the Tailwind import.
- The theme. Tailwind's colour, font family, font weight, radius and shadow scales are reset, then the Dusk colours, Wix Madefor families, radii and shadows are defined. Spacing keeps Tailwind's 4px unit but only the Hallmark steps exist (2, 4, 8, 12, 16, 24, 40, 64, 96, 144px, as the numeric keys 0.5, 1, 2, 3, 4, 6, 10, 16, 24, 36, plus 0). There are no named spacing tokens: `--spacing-xl` would resize every `max-w-xl`. A spacing value outside the steps (`p-5`, `h-12`) compiles to nothing; use an arbitrary value such as `h-[3.25rem]` for a component size that needs one. The `lg` breakpoint is 60rem, the layout break.
- Three custom utilities: `glass` (blur, a lit top edge and a soft shadow), `well` (the bone panel) and `pill` (the primary action). Glass is a solid surface by default; the translucent, blurred fill applies only where `backdrop-filter` is supported, and the solid surface returns under `prefers-reduced-transparency`. Shape (radius) is added with `rounded-*`, not built into `glass` or `well`.
- The drift animation token, used only with `motion-safe:`.
- The font declarations. Wix Madefor Display 500 and Text 400, 500 and 600 are self-hosted as Latin WOFF2 from the Fontsource packages (5.3.1, SIL OFL 1.1; licences are beside the files in `public/fonts/`), with `font-display: swap` and preloads. No hosted font stylesheet is used.
- A small base layer: text selection, an immediate high-contrast focus ring, and scroll padding so anchors land below the fixed navigation.
- The official typography plugin for rendered Markdown, mapped to the Dusk tokens.

The old page rules are loaded into the `components` layer until the pages are rebuilt, so utilities override them and Preflight does not.

Considered and rejected: a Nuxt Tailwind module and a config file (a second place to configure the same theme), keeping Tailwind's default scales (any default palette utility would compile), and hand-written component CSS beside the utilities (two conventions).
