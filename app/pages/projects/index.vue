<script setup lang="ts">
import { publishedCount } from '~/utils/publishedCount'

const [{ data: profile, error: profileError }, { data: projects, error: projectError }] = await Promise.all([
  useProfile(),
  useAsyncData('archive-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC').select('path', 'title', 'description', 'tagline', 'scope', 'liveUrl', 'sourceUrl', 'cover').all()),
])
if (profileError.value) throw profileError.value
if (projectError.value) throw projectError.value

useSeoMeta({
  title: () => `All projects — ${profile.value?.name}`,
  description: () => `Browse the public project notes by ${profile.value?.name}.`,
})
</script>

<template>
  <div v-if="projects" class="min-h-svh bg-paper font-body text-ink-2">
    <main id="main-content" class="mx-auto max-w-[84rem] px-6 pb-24 pt-24 focus-visible:-outline-offset-4 lg:px-10 lg:pt-36" tabindex="-1">
      <h1 class="min-w-0 wrap-break-word text-balance font-display text-[clamp(2.5rem,9vw,4rem)] font-medium leading-[1.06] tracking-[-0.022em] text-ink">All projects</h1>
      <p class="mt-4 text-[1.1875rem] text-muted">{{ publishedCount(projects.length) }}</p>
      <ProjectList :projects="projects" class="mt-10" />
    </main>
  </div>
</template>
