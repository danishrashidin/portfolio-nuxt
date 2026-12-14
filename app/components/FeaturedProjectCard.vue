<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ project: SelectedProject }>()
</script>

<template>
  <article :data-project-transition="project.path" class="reveal group relative flex min-w-0 flex-col">
    <figure>
      <div class="well relative aspect-5/4 overflow-clip rounded-card">
        <ProjectImage
          v-bind="project.cover" data-project-part="cover"
          class="project-transition cover-feedback absolute inset-0 m-auto h-auto max-h-[84%] w-auto max-w-[84%] rounded-inner bg-card p-2 object-contain shadow-well"
          loading="lazy" decoding="async"
        />
      </div>
      <figcaption v-if="project.caption" class="mt-2 text-[0.9375rem] text-muted">{{ project.caption }}</figcaption>
    </figure>
    <h3 data-project-part="title" class="project-transition mt-4 w-fit font-body text-[1.0625rem] font-medium leading-snug wrap-anywhere text-ink">
      <NuxtLink :to="project.path" class="no-underline after:absolute after:inset-0 hover:underline">{{ project.title }}</NuxtLink>
    </h3>
    <p class="mt-2 text-muted">{{ project.tagline || project.description }}</p>
    <ScopeNote :project="project" class="relative z-10 mt-3" />
    <div class="mt-auto pt-2">
      <NuxtLink :to="project.path" class="relative inline-flex min-h-[2.75rem] items-center gap-2 font-semibold text-accent no-underline hover:underline">
        Read the write-up
        <span aria-hidden="true" class="arrow-feedback icon-[lucide--arrow-right] shrink-0"></span>
      </NuxtLink>
    </div>
  </article>
</template>
