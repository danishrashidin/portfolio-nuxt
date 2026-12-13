<script setup lang="ts">
import type { ProjectRow } from '~/utils/types'

defineProps<{ projects: ProjectRow[]; showArchiveLink?: boolean }>()
</script>

<template>
  <div class="glass @container rounded-card p-4 font-body text-ink-2">
    <ol data-project-index>
      <li v-for="project in projects" :key="project.path" class="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 border-t border-light/7 px-1 py-3 first:border-t-0 @md:grid-cols-[2.5rem_minmax(0,1fr)_auto_4.5rem]">
        <span aria-hidden="true" class="col-start-1 row-span-2 row-start-1 grid size-[2.125rem] place-items-center rounded-full bg-light/5 text-sm font-medium text-ink-2 inset-ring-1 inset-ring-light/12 @md:row-span-1">{{ project.title.charAt(0).toUpperCase() }}</span>
        <div class="col-start-2 row-start-1 min-w-0">
          <h2 class="font-body text-[1.0625rem] font-medium leading-snug tracking-normal text-ink"><NuxtLink :to="project.path" class="no-underline">{{ project.title }}</NuxtLink></h2>
          <p class="text-[0.8125rem] leading-snug text-muted">{{ project.tagline || project.description }}</p>
        </div>
        <span v-if="project.liveUrl || project.sourceUrl" class="col-start-2 row-start-2 inline-flex items-center gap-2 text-[0.8125rem] text-muted @md:col-start-3 @md:row-start-1">
          <span aria-hidden="true" class="shrink-0" :class="project.liveUrl ? 'icon-[lucide--globe]' : 'icon-[lucide--git-branch]'"></span>
          {{ project.liveUrl ? 'Live site' : 'Open source' }}
        </span>
        <ScopeNote
          v-if="project.scope" compact :scope="project.scope" :path="project.path" :title="project.title"
          class="col-start-3 row-span-2 row-start-1 open:col-span-full open:row-span-1 open:row-start-3 @md:not-open:col-start-4 @md:not-open:row-span-1"
        />
      </li>
    </ol>
    <NuxtLink v-if="showArchiveLink" to="/projects" class="mt-1 flex items-center gap-2 rounded-inner bg-light/5 px-4 py-3 text-sm font-semibold text-accent no-underline hover:bg-light/10">
      Browse all projects
      <span aria-hidden="true" class="icon-[lucide--arrow-right] shrink-0"></span>
    </NuxtLink>
  </div>
</template>
