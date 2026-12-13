<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

const props = defineProps<{ project: SelectedProject }>()
const parts = computed(() => props.project.parts ?? [])
const chosen = ref(0)
const interactive = ref(false)
onMounted(() => { interactive.value = true })
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-16">
    <div>
      <SectionHeading>{{ project.featureHeading || project.title }}</SectionHeading>
      <p class="mt-4 max-w-[36ch] text-[1.1875rem] text-muted">{{ project.description }}</p>
      <ol class="mt-10 border-t border-rule">
        <li v-for="(part, index) in parts" :key="part.name" class="border-b border-rule">
          <button v-if="interactive" type="button" :aria-pressed="index === chosen" class="group flex min-h-[3rem] w-full items-center gap-4 py-3 text-left font-medium text-ink-2 hover:text-ink aria-pressed:text-ink" @click="chosen = index">
            <span aria-hidden="true" class="size-2 shrink-0 rounded-full group-aria-pressed:bg-accent" />
            {{ part.name }}
          </button>
          <span v-else class="block py-3 pl-6 font-medium text-ink-2">{{ part.name }}</span>
          <p v-if="!interactive || index === chosen" class="-mt-2 pb-4 pl-6 text-[0.9375rem] text-muted">{{ part.line }}</p>
        </li>
      </ol>
    </div>
    <!-- Every screenshot shares one cell, so the pane keeps the height of the tallest and nothing below it moves when the chosen part changes. -->
    <figure class="glass rounded-card p-3">
      <div class="grid">
        <div v-for="(part, index) in parts" :key="part.name" class="col-start-1 row-start-1 self-center" :class="{ invisible: index !== chosen }">
          <ProjectImage v-bind="part.screenshot" class="h-auto w-full rounded-inner" loading="lazy" decoding="async" />
        </div>
      </div>
      <figcaption class="px-2 pb-1 pt-3">
        <h3 class="font-body text-[1.0625rem] font-medium leading-snug tracking-normal"><NuxtLink :to="project.path" class="text-ink no-underline hover:underline">{{ project.title }}</NuxtLink></h3>
        <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" class="mt-3" />
      </figcaption>
    </figure>
  </div>
</template>
