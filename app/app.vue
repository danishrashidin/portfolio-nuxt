<script setup lang="ts">
const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()

useHead(() => ({
  htmlAttrs: { lang: 'en' },
  link: [
    { rel: 'canonical', href: new URL(route.path, siteUrl).href },
    { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/newsreader-latin-400-normal.woff2', crossorigin: 'anonymous' },
  ],
}))
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>
