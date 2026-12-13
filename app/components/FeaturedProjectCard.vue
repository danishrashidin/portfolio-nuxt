<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ project: SelectedProject }>()
</script>

<template>
  <article class="reveal flex min-w-0 flex-col">
    <figure>
      <div class="well relative aspect-5/4 overflow-clip">
        <ProjectImage v-bind="project.cover" class="absolute inset-0 m-auto h-auto max-h-[84%] w-auto max-w-[84%] rounded-inner bg-card p-2 object-contain shadow-well motion-safe:transition-transform motion-safe:duration-[180ms] motion-safe:hover:scale-[1.015] motion-safe:active:scale-[1.015]" loading="lazy" decoding="async" />
      </div>
      <figcaption v-if="project.caption" class="mt-2 text-[0.9375rem] text-muted">{{ project.caption }}</figcaption>
    </figure>
    <h3 class="mt-4 font-display text-2xl font-medium leading-snug wrap-anywhere text-ink">
      <NuxtLink :to="project.path" class="no-underline hover:underline">{{ project.title }}</NuxtLink>
    </h3>
    <p class="mt-2 text-muted">{{ project.tagline || project.description }}</p>
    <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" class="mt-3" />
    <div class="mt-auto pt-2">
      <NuxtLink :to="project.path" class="group inline-flex min-h-[2.75rem] items-center gap-2 font-semibold text-accent no-underline hover:underline">
        Read the write-up
        <span aria-hidden="true" class="arrow-feedback icon-[lucide--arrow-right] shrink-0"></span>
      </NuxtLink>
    </div>
  </article>
</template>
