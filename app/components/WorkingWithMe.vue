<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import type { Profile } from '~/utils/types'

const props = defineProps<{
  startYear: number
  strengths?: Profile['strengths']
  projects: Pick<Collections['projects'], 'path' | 'title' | 'skills'>[]
}>()

const titles = computed(() => {
  const byPath = new Map<string, string>()
  for (const { path, title } of props.projects) byPath.set(path, title)
  return byPath
})
</script>

<template>
  <section aria-labelledby="working-with-me-heading">
    <SectionHeading id="working-with-me-heading">Working with me</SectionHeading>
    <p class="mt-4 text-[1.1875rem] text-muted">What I bring to a team, and the projects that show it.</p>
    <SummaryFigures :start-year="startYear" :projects="projects" class="mt-10" />
    <ul v-if="strengths?.length" role="list" aria-label="Strengths" class="mt-10 grid gap-4 lg:grid-cols-2">
      <li v-for="(strength, index) in strengths" :key="index" class="reveal min-w-0 rounded-card bg-light/5 p-6 inset-ring-1 inset-ring-light/12">
        <h3 class="wrap-break-word text-[1.0625rem] font-semibold text-ink">{{ strength.title }}</h3>
        <p class="mt-2 wrap-break-word">{{ strength.detail }}</p>
        <p class="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted">
          <span>Seen in</span>
          <NuxtLink v-for="path in strength.evidence" :key="path" :to="path" class="min-w-0 wrap-break-word text-accent underline underline-offset-4 hover:text-accent-hi">{{ titles.get(path) }}</NuxtLink>
        </p>
      </li>
    </ul>
  </section>
</template>
