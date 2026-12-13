<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ project: SelectedProject }>()
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-x-16">
    <div class="lg:order-2">
      <SectionHeading>{{ project.featureHeading || project.title }}</SectionHeading>
      <p class="mt-4 max-w-[36ch] text-[1.1875rem] text-muted">{{ project.description }}</p>
    </div>
    <figure>
      <div class="well grid aspect-5/4 place-items-center rounded-card p-[8%]">
        <div class="w-full rounded-inner bg-card p-2 shadow-well">
          <ProjectImage :image="project.cover" class="h-auto w-full rounded-[0.375rem]" loading="lazy" decoding="async" />
        </div>
      </div>
      <figcaption class="mt-4">
        <h3 class="font-body text-[1.0625rem] font-medium leading-snug tracking-normal"><NuxtLink :to="project.path" class="text-ink no-underline hover:underline">{{ project.title }}</NuxtLink></h3>
        <p v-if="project.caption" class="mt-1 text-[0.9375rem] text-muted">{{ project.caption }}</p>
        <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" class="mt-3" />
      </figcaption>
    </figure>
  </div>
</template>
