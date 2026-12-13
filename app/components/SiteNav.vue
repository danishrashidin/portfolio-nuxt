<script setup lang="ts">
const route = useRoute()
const { data: profile } = await useProfile()
const home = computed(() => route.name === 'index')
const writeUp = computed(() => route.name === 'projects-slug')
const skip = computed(() => home.value
  ? { href: '#inside', label: 'Skip to the work' }
  : { href: '#main-content', label: writeUp.value ? 'Skip to the project' : 'Skip to the projects' })
const item = 'rounded-full px-2 py-3 no-underline hover:bg-light/10 sm:px-4'
</script>

<template>
  <template v-if="profile">
    <a :href="skip.href" class="pill fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">{{ skip.label }}</a>
    <nav aria-label="Site navigation" class="glass fixed left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full py-2 pl-4 pr-2 font-body text-sm font-medium leading-none text-ink sm:pl-6 sm:text-[0.9375rem]">
      <span v-if="home" class="mr-2 sm:mr-10">{{ profile.name }}</span>
      <NuxtLink v-else to="/" class="mr-2 no-underline sm:mr-10">{{ profile.name }}</NuxtLink>
      <a v-if="home" href="#profile" :class="item">About</a>
      <NuxtLink v-else-if="writeUp" to="/projects" :class="item">Archive</NuxtLink>
      <NuxtLink v-else to="/#profile" :class="item">About</NuxtLink>
      <a :href="`mailto:${profile.email}`" class="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-3 font-semibold text-accent-ink no-underline hover:bg-accent-hi sm:gap-2 sm:px-4">
        <span aria-hidden="true" class="icon-[lucide--mail] shrink-0"></span>
        Email me
      </a>
    </nav>
  </template>
</template>
