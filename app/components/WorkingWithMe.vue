<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import { NuxtLink } from '#components'
import type { Profile } from '~/utils/types'

const props = defineProps<{
  startYear: number
  strengths?: Profile['strengths']
  projects: Pick<Collections['projects'], 'path' | 'title' | 'skills'>[]
}>()

const year = useState('summary-year', () => new Date().getFullYear())
const technologyCount = computed(() => {
  const technologies = new Set<string>()
  for (const { skills } of props.projects) {
    for (const skill of skills) technologies.add(skill)
  }
  return technologies.size
})
const figures = computed(() => [
  { value: year.value - props.startYear, unit: '+ years', label: `building for the web, since ${props.startYear}` },
  { value: props.projects.length, label: 'projects to explore', to: '/projects' },
  { value: technologyCount.value, label: 'technologies used across them' },
])

const figuresRow = useTemplateRef('figuresRow')
const progress = ref(1)
let observer: IntersectionObserver | undefined
let frame: number | undefined

onMounted(() => {
  year.value = new Date().getFullYear()
  if (!figuresRow.value || !('IntersectionObserver' in window)) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    if (reducedMotion.matches) return

    progress.value = 0
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = reducedMotion.matches ? 1 : Math.min((now - start) / 900, 1)
      progress.value = 1 - (1 - elapsed) ** 3
      if (elapsed < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  })
  observer.observe(figuresRow.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (frame !== undefined) cancelAnimationFrame(frame)
})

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
    <ul ref="figuresRow" role="list" aria-label="Summary figures" class="reveal mt-10 grid gap-4 lg:grid-cols-3">
      <li v-for="figure in figures" :key="figure.label" class="rounded-card bg-light/5 inset-ring-1 inset-ring-light/12">
        <component :is="figure.to ? NuxtLink : 'div'" :to="figure.to" class="block rounded-card p-6" :class="{ 'hover:bg-light/5': figure.to }">
          <span class="block text-[2rem] font-medium leading-none text-ink tabular-nums">
            <span class="sr-only">{{ figure.value }}{{ figure.unit }}</span>
            <span aria-hidden="true"><span class="inline-block text-right" :style="{ minWidth: `${String(figure.value).length}ch` }">{{ Math.round(figure.value * progress) }}</span>{{ figure.unit }}</span>
          </span>
          <span class="mt-2 block text-muted">{{ figure.label }}</span>
        </component>
      </li>
    </ul>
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
