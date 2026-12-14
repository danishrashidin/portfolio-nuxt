<script setup lang="ts">
import { arrangeProjects } from '~/utils/arrangeProjects'

const [{ data: profile, error: profileError }, { data: projects, error: projectError }] = await Promise.all([
  useProfile(),
  useAsyncData('home-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC')
    .select('path', 'title', 'description', 'tagline', 'scope', 'liveUrl', 'sourceUrl', 'cover', 'caption', 'skills').all()),
])
if (profileError.value) throw profileError.value
if (projectError.value) throw projectError.value

const contents = computed(() => profile.value && projects.value && arrangeProjects(projects.value, profile.value.selectedPaths))
const hasMoreWork = computed(() => !!contents.value?.remaining.length)
const headlineWords = computed(() => profile.value?.headline.trim().split(/\s+/) ?? [])
useSeoMeta({
  title: () => `${profile.value?.name} — ${profile.value?.role}`,
  description: () => profile.value?.intro,
})
</script>

<template>
  <div v-if="profile && contents" class="bg-paper font-body text-ink-2">
    <main>
      <div class="relative">
        <ScreenshotWall />
        <section aria-label="Introduction" class="relative mx-auto max-w-[90rem] px-6 pb-10 pt-24 lg:grid lg:min-h-svh lg:content-center lg:px-[3rem] lg:pb-24 lg:pt-[7.5rem]">
          <div class="mb-6 flex items-center gap-3 lg:gap-4 intro-name-timeline">
            <img v-if="profile.portrait" :src="profile.portrait.src" :alt="profile.portrait.alt" :width="profile.portrait.width" :height="profile.portrait.height" class="size-[3rem] shrink-0 rounded-full object-cover ring-1 ring-light/15 motion-safe:animate-portrait-in lg:size-16">
            <p class="font-medium text-ink motion-safe:animate-rise-in motion-safe:[animation-delay:30ms]">{{ profile.name }}</p>
          </div>
          <h1 :aria-label="profile.headline" class="min-w-0 max-w-[14ch] wrap-break-word text-balance font-display text-[clamp(2rem,10vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.022em] text-ink lg:text-[4rem]">
            <template v-for="(word, index) in headlineWords" :key="index">{{ index ? ' ' : '' }}<span
              aria-hidden="true"
              class="inline-block max-w-full motion-safe:animate-word-in motion-safe:[animation-delay:calc(75ms_+_350ms_*_var(--word-progress))]"
              :style="{ '--word-progress': index / headlineWords.length }"
            >{{ word }}</span></template>
          </h1>
          <p class="mt-6 max-w-[31ch] text-[1.1875rem] motion-safe:animate-rise-in motion-safe:[animation-delay:435ms]">{{ profile.intro }}</p>
          <div class="mt-10 flex flex-wrap gap-3 motion-safe:animate-rise-in motion-safe:[animation-delay:500ms] motion-safe:focus-within:animate-none">
            <a :href="`mailto:${profile.email}`" class="pill gap-1 max-sm:px-4 sm:gap-2">
              <span aria-hidden="true" class="icon-[lucide--mail] shrink-0"></span>
              Email me
            </a>
            <a href="#inside" class="pill-feedback group inline-flex min-h-[3rem] items-center gap-1 rounded-full bg-light/5 px-4 text-[0.9375rem] font-semibold leading-none text-ink no-underline inset-ring-1 inset-ring-light/15 hover:bg-light/10 sm:gap-2 sm:px-6">
              See the work
              <span aria-hidden="true" class="arrow-feedback icon-[lucide--arrow-down] shrink-0 [--arrow-offset:0_2px]"></span>
            </a>
          </div>
        </section>
      </div>
      <div class="mx-auto max-w-[90rem] space-y-24 px-6 pt-16 lg:space-y-36 lg:px-[3rem]">
        <WorkingWithMe v-if="projects" :start-year="profile.startYear" :strengths="profile.strengths" :projects="projects" />
        <FeaturedProjects v-if="contents.selected.length" id="inside" tabindex="-1" :projects="contents.selected" />
        <component
          :is="hasMoreWork ? 'section' : 'div'"
          :id="contents.selected.length ? undefined : 'inside'"
          :aria-labelledby="hasMoreWork ? 'more-work-heading' : undefined"
          :tabindex="contents.selected.length ? undefined : -1"
        >
          <SectionHeading v-if="hasMoreWork" id="more-work-heading">More of my work</SectionHeading>
          <ProjectList v-if="hasMoreWork" :projects="contents.remaining" heading="h3" reveal class="mt-10" />
          <NuxtLink to="/projects" :class="{ 'mt-6': hasMoreWork }" class="pill-feedback group inline-flex min-h-[3rem] items-center gap-2 rounded-full bg-light/5 px-4 py-3 text-sm font-semibold text-accent no-underline hover:bg-light/10">
            Explore all {{ contents.total }} projects
            <span aria-hidden="true" class="arrow-feedback icon-[lucide--arrow-right] shrink-0"></span>
          </NuxtLink>
        </component>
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
