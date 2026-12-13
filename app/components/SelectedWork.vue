<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ projects: SelectedProject[] }>()
</script>

<template>
  <section data-selected-work aria-label="Selected work" class="mx-auto max-w-[90rem] space-y-24 px-6 pt-10 lg:space-y-36 lg:px-[3rem] lg:pt-36">
    <template v-for="(project, index) in projects" :key="project.path">
      <ProjectTour v-if="index === 0 && project.parts?.length" :project="project" />
      <ProjectFigure v-else :project="project" />
    </template>
  </section>
</template>
