<script setup lang="ts">
const route = useRoute()
const { data: profile } = await useProfile()
const home = computed(() => route.name === 'index')
const writeUp = computed(() => route.name === 'projects-slug')
const skip = computed(() => home.value
  ? { href: '#inside', label: 'Skip to the work' }
  : { href: '#main-content', label: writeUp.value ? 'Skip to the project' : 'Skip to the projects' })
const item = 'inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center gap-2 rounded-full px-2 no-underline hover:bg-light/10 motion-safe:transition-transform motion-safe:active:scale-[0.97] sm:px-4'
</script>

<template>
  <template v-if="profile">
    <a :href="skip.href" class="pill fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">{{ skip.label }}</a>
    <nav aria-label="Site navigation" class="glass fixed left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded-full p-2 font-body text-sm font-medium leading-none text-ink sm:gap-1 sm:pl-6 sm:text-[0.9375rem]">
      <span v-if="home" class="mr-1 sm:mr-10">{{ profile.name }}</span>
      <NuxtLink v-else to="/" class="mr-1 no-underline sm:mr-10">{{ profile.name }}</NuxtLink>
      <NuxtLink to="/projects" aria-label="Projects" :class="item" class="aria-[current=page]:bg-light/10">
        <span aria-hidden="true" class="icon-[lucide--folder] shrink-0"></span>
        <span class="hidden sm:inline">Projects</span>
      </NuxtLink>
      <NuxtLink :to="home ? '#profile' : '/#profile'" :external="home" aria-label="About" :class="item">
        <span aria-hidden="true" class="icon-[lucide--user] shrink-0"></span>
        <span class="hidden sm:inline">About</span>
      </NuxtLink>
      <a :href="`mailto:${profile.email}`" class="inline-flex min-h-[2.75rem] items-center gap-1 rounded-full bg-accent px-2 font-semibold text-accent-ink no-underline hover:bg-accent-hi motion-safe:transition-transform motion-safe:active:scale-[0.97] sm:gap-2 sm:px-4">
        <span aria-hidden="true" class="icon-[lucide--mail] shrink-0"></span>
        Email me
      </a>
    </nav>
  </template>
</template>
