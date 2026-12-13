<script setup lang="ts">
const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()
const preloadedFonts = [
  'wix-madefor-display-latin-500-normal',
  'wix-madefor-text-latin-400-normal',
  'wix-madefor-text-latin-500-normal',
  'wix-madefor-text-latin-600-normal',
]

useHead(() => ({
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
