<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ projects: SelectedProject[] }>()
</script>

<template>
  <section aria-labelledby="featured-heading">
    <SectionHeading id="featured-heading">Featured projects</SectionHeading>
    <p class="mt-4 text-[1.1875rem] text-muted">{{ projects.length === 1 ? "The project I'd start with." : `${projects.length} projects I'd start with.` }}</p>
    <div class="mt-10 grid gap-10 lg:grid-cols-3">
      <FeaturedProjectCard v-for="project in projects" :key="project.path" :project="project" />
    </div>
  </section>
</template>
