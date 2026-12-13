<script setup lang="ts">
const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()
// Newsreader stays until the old page styles are removed.
const preloadedFonts = [
  'newsreader-latin-400-normal',
  'wix-madefor-display-latin-500-normal',
  'wix-madefor-text-latin-400-normal',
  'wix-madefor-text-latin-500-normal',
  'wix-madefor-text-latin-600-normal',
]

useHead(() => ({
  htmlAttrs: { lang: 'en' },
  link: [
    { rel: 'canonical', href: new URL(route.path, siteUrl).href },
    ...preloadedFonts.map(font => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${font}.woff2`, crossorigin: 'anonymous' }) as const),
  ],
}))
</script>

<template>
  <div>
    <SiteNav />
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>
