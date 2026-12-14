<script setup lang="ts">
const route = useRoute()
const { data: profile } = await useProfile()
const home = computed(() => route.name === 'index')
const writeUp = computed(() => route.name === 'projects-slug')
const skip = computed(() => home.value
  ? { href: '#inside', label: 'Skip to the work' }
  : { href: '#main-content', label: writeUp.value ? 'Skip to the project' : 'Skip to the projects' })
const menu = useTemplateRef<HTMLDivElement>('menu')
const closeMenu = () => menu.value?.hidePopover?.()
watch(() => route.fullPath, closeMenu)
</script>

<template>
  <template v-if="profile">
    <a :href="skip.href" class="pill fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">{{ skip.label }}</a>
    <nav aria-label="Site navigation" class="glass group fixed top-3 z-40 flex items-center whitespace-nowrap rounded-full p-2 pl-4 font-body text-sm font-medium leading-none text-ink max-sm:inset-x-3 sm:left-1/2 sm:-translate-x-1/2 sm:pl-6 sm:text-[0.9375rem]">
      <span :class="{ 'nav-name-reveal': home }" class="grid min-w-0 grid-cols-[1fr] overflow-clip has-focus-visible:overflow-visible sm:me-10">
        <NuxtLink :to="home ? '#' : '/'" :external="home" class="min-w-0 no-underline">{{ profile.name }}</NuxtLink>
      </span>
      <div class="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
        <SiteNavLinks :home="home" inline />
        <a :href="`mailto:${profile.email}`" class="pill-feedback inline-flex min-h-[2.75rem] items-center gap-1 rounded-full bg-accent px-2 font-semibold text-accent-ink no-underline hover:bg-accent-hi sm:gap-2 sm:px-4">
          <span aria-hidden="true" class="icon-[lucide--mail] shrink-0"></span>
          Email me
        </a>
        <button type="button" popovertarget="site-nav-menu" aria-controls="site-nav-menu" class="pill-feedback inline-flex min-h-[2.75rem] min-w-[2.75rem] cursor-pointer items-center justify-center gap-1 rounded-full px-1 hover:bg-light/10 not-supports-[selector(:popover-open)]:hidden sm:hidden">
          <span aria-hidden="true" class="icon-[lucide--menu] shrink-0 group-has-[:popover-open]:hidden"></span>
          <span aria-hidden="true" class="icon-[lucide--x] hidden shrink-0 group-has-[:popover-open]:inline-block"></span>
          Menu
        </button>
        <div id="site-nav-menu" ref="menu" popover="auto" class="glass fixed inset-x-3 top-[5rem] bottom-auto m-0 w-auto max-w-none gap-1 rounded-card p-2 text-ink max-sm:open:grid max-sm:not-supports-[selector(:popover-open)]:grid sm:hidden">
          <SiteNavLinks :home="home" @select="closeMenu" />
        </div>
      </div>
    </nav>
  </template>
</template>
