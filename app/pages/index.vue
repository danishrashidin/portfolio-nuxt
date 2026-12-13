<script setup lang="ts">
import { arrangeProjects } from '~/utils/arrangeProjects'

const [{ data: profile, error: profileError }, { data: projects, error: projectError }] = await Promise.all([
  useProfile(),
  useAsyncData('home-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC')
    .select('path', 'title', 'description', 'tagline', 'scope', 'liveUrl', 'sourceUrl', 'featureHeading', 'cover', 'caption', 'parts', 'contributions').all()),
])
if (profileError.value) throw profileError.value
if (projectError.value) throw projectError.value

const contents = computed(() => profile.value && projects.value && arrangeProjects(projects.value, profile.value.selectedPaths))
useSeoMeta({
  title: () => `${profile.value?.name} — ${profile.value?.role}`,
  description: () => profile.value?.intro,
})
</script>

<template>
  <main v-if="profile && contents">
    <!-- One grid, one Projects list: beside the introduction from 60rem, after the selected work below it. The legacy paper on #inside goes with the legacy sheets. -->
    <div class="relative grid bg-paper grid-cols-[var(--edge)_minmax(0,1fr)_var(--edge)] [--edge:1.5rem] lg:grid-cols-[var(--edge)_minmax(0,5fr)_4rem_minmax(0,7fr)_var(--edge)] lg:grid-rows-[minmax(100svh,auto)_auto] lg:[--edge:max(3rem,calc((100%_-_84rem)_/_2))]">
      <ScreenshotWall :projects="contents.archive" />
      <section aria-label="Introduction" class="relative z-10 col-start-2 mb-10 mt-24 font-body text-ink-2 lg:row-start-1 lg:mb-24 lg:mt-[7.5rem] lg:self-center">
        <h1 class="max-w-[11ch] text-balance font-display text-[clamp(2.5rem,9vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.022em] text-ink lg:text-[4rem]">{{ profile.headline }}</h1>
        <p class="mt-6 max-w-[31ch] text-[1.1875rem]">{{ profile.intro }}</p>
        <div class="mt-10 flex flex-wrap gap-3">
          <a :href="`mailto:${profile.email}`" class="pill focus-visible:outline-focus">Email me</a>
          <a href="#inside" class="inline-flex min-h-[3rem] items-center rounded-full bg-light/5 px-6 text-[0.9375rem] font-semibold leading-none text-ink no-underline inset-ring-1 inset-ring-light/15 hover:bg-light/10">See the work</a>
        </div>
      </section>
      <ProjectList :projects="contents.archive" class="relative z-10 col-start-2 order-last mb-10 mt-10 lg:order-none lg:col-start-4 lg:row-start-1 lg:mb-24 lg:mt-[7.5rem] lg:self-center" />
      <div id="inside" class="col-span-full bg-(--paper) lg:row-start-2" tabindex="-1">
        <SelectedWork :projects="contents.selected" />
      </div>
    </div>
    <section id="profile" class="profile-sheet" aria-labelledby="profile-heading" tabindex="-1">
      <div class="page-width sheet">
        <h2 id="profile-heading" class="sheet-title">About {{ profile.name }}</h2>
        <p class="profile-copy">I’m a {{ profile.role }} in {{ profile.location }}. I started working professionally in software in {{ profile.startYear }}.</p>
        <nav aria-label="Contact" class="profile-links">
          <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
          <a :href="profile.github">GitHub</a>
          <a :href="profile.linkedin">LinkedIn</a>
        </nav>
      </div>
    </section>
  </main>
</template>
