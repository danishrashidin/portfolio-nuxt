<script setup lang="ts">
import type { Collections } from '@nuxt/content'
import { NuxtLink } from '#components'

const props = defineProps<{
  startYear: number
  projects: Pick<Collections['projects'], 'skills'>[]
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
</script>

<template>
  <ul ref="figuresRow" role="list" aria-label="Summary figures" class="reveal grid gap-4 lg:grid-cols-3">
    <li v-for="figure in figures" :key="figure.label" class="rounded-card bg-light/5 inset-ring-1 inset-ring-light/12">
      <component :is="figure.to ? NuxtLink : 'div'" :to="figure.to" class="block rounded-card p-6" :class="{ 'hover:bg-light/5': figure.to }">
        <span class="block text-[2rem] font-medium leading-none text-ink tabular-nums">
          <span class="sr-only">{{ figure.value }}{{ figure.unit }}</span>
          <span aria-hidden="true"><span class="inline-block min-w-(--figure-width) text-right" :style="{ '--figure-width': `${String(figure.value).length}ch` }">{{ Math.round(figure.value * progress) }}</span>{{ figure.unit }}</span>
        </span>
        <span class="mt-2 block text-muted">{{ figure.label }}</span>
      </component>
    </li>
  </ul>
</template>
