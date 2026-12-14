<script setup lang="ts">
import type { ProjectRow } from '~/utils/types'

defineProps<{ projects: ProjectRow[]; heading?: 'h2' | 'h3'; reveal?: boolean }>()
const statusClass = 'col-start-2 row-start-2 inline-flex items-center gap-2 text-[0.8125rem] text-muted @md:col-start-3 @md:row-start-1'
</script>

<template>
  <div class="glass @container rounded-card p-4 font-body text-ink-2">
    <ol data-project-index>
      <li v-for="project in projects" :key="project.path" :data-project-transition="project.path" :class="{ reveal }" class="group relative isolate grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-light/7 px-1 py-3 first:border-t-0 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-inner hover:before:bg-light/5 motion-safe:before:transition-colors motion-safe:before:duration-150 @md:grid-cols-[2.5rem_minmax(0,1fr)_auto_4.5rem]">
        <span aria-hidden="true" class="relative col-start-1 row-span-2 row-start-1 @md:row-span-1">
          <span class="block overflow-clip rounded-inner">
            <ProjectImage
              v-bind="project.cover" alt="" data-project-part="cover"
              class="project-transition cover-feedback aspect-square w-full rounded-inner bg-card object-contain"
              loading="lazy" decoding="async"
            />
          </span>
          <span class="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-smoke text-[0.625rem] font-medium text-ink-2 inset-ring-1 inset-ring-light/12">{{ project.title.charAt(0).toUpperCase() }}</span>
        </span>
        <div class="col-start-2 row-start-1 min-w-0">
          <component
            :is="heading || 'h2'" data-project-part="title"
            class="project-transition w-fit font-body text-[1.0625rem] font-medium leading-snug tracking-normal wrap-anywhere text-ink"
          >
            <NuxtLink :to="project.path" class="no-underline after:absolute after:inset-0 after:z-1 after:rounded-inner group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus">{{ project.title }}</NuxtLink>
          </component>
          <p class="text-[0.8125rem] leading-snug text-muted">{{ project.tagline || project.description }}</p>
        </div>
        <span v-if="project.liveUrl" :class="statusClass">
          <span aria-hidden="true" class="icon-[lucide--globe] shrink-0"></span>
          Live site
        </span>
        <span v-else-if="project.sourceUrl" :class="statusClass">
          <span aria-hidden="true" class="icon-[lucide--git-branch] shrink-0"></span>
          Open source
        </span>
        <ScopeNote
          :project="project" compact
          class="relative z-10 col-start-3 row-span-2 row-start-1 open:col-span-full open:row-span-1 open:row-start-3 @md:not-open:col-start-4 @md:not-open:row-span-1"
        />
      </li>
    </ol>
  </div>
</template>
