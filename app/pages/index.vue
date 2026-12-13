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
  <div v-if="profile && contents" class="bg-paper font-body text-ink-2">
    <main>
      <!-- One grid, one Projects list: beside the introduction from 60rem, after the selected work below it. -->
      <div class="relative grid grid-cols-[var(--edge)_minmax(0,1fr)_var(--edge)] [--edge:1.5rem] lg:grid-cols-[var(--edge)_minmax(0,5fr)_4rem_minmax(0,7fr)_var(--edge)] lg:grid-rows-[minmax(100svh,auto)] lg:[reading-flow:grid-rows] lg:[--edge:max(3rem,calc((100%_-_84rem)_/_2))]">
        <ScreenshotWall />
        <section aria-label="Introduction" class="relative z-10 col-start-2 mb-10 mt-24 font-body text-ink-2 lg:row-start-1 lg:mb-24 lg:mt-[7.5rem] lg:self-center">
          <h1 class="min-w-0 max-w-[11ch] wrap-break-word text-balance font-display text-[clamp(2.5rem,9vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.022em] text-ink lg:text-[4rem]">{{ profile.headline }}</h1>
          <p class="mt-6 max-w-[31ch] text-[1.1875rem]">{{ profile.intro }}</p>
          <div class="mt-10 flex flex-wrap gap-3">
            <a :href="`mailto:${profile.email}`" class="pill gap-2 max-sm:px-4">
              <span aria-hidden="true" class="icon-[lucide--mail] shrink-0"></span>
              Email me
            </a>
            <a href="#inside" class="inline-flex min-h-[3rem] items-center gap-2 rounded-full bg-light/5 px-4 text-[0.9375rem] font-semibold leading-none text-ink no-underline inset-ring-1 inset-ring-light/15 hover:bg-light/10 sm:px-6">
              See the work
              <span aria-hidden="true" class="icon-[lucide--arrow-down] shrink-0"></span>
            </a>
          </div>
        </section>
        <div v-if="contents.selected.length" class="col-span-full lg:row-start-2">
          <SelectedWork id="inside" tabindex="-1" :projects="contents.selected" class="focus-visible:-outline-offset-4" />
        </div>
        <div class="relative z-10 col-start-2 my-10 lg:col-start-4 lg:row-start-1 lg:mb-24 lg:mt-[7.5rem] lg:self-center">
          <ProjectList
            :projects="contents.archive" show-archive-link
            v-bind="contents.selected.length ? {} : { id: 'inside', role: 'region', 'aria-label': 'Projects', tabindex: -1 }"
          />
        </div>
      </div>
      <div class="mx-auto max-w-[90rem] space-y-24 px-6 pt-24 lg:space-y-36 lg:px-[3rem] lg:pt-36">
        <ProjectContributions v-if="contents.selected[0]" :project="contents.selected[0]" />
        <ContactCard :profile="profile" />
      </div>
    </main>
    <div class="mx-auto mt-24 max-w-[90rem] px-6 lg:mt-36 lg:px-[3rem]">
      <footer class="flex flex-wrap justify-between gap-x-10 gap-y-2 border-t border-rule pb-10 pt-6 text-[0.8125rem] text-muted">
        <span>{{ profile.name }}, {{ profile.location }}</span>
        <span>Screens from my own projects</span>
      </footer>
    </div>
  </div>
</template>
