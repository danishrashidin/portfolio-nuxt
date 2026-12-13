<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

const props = defineProps<{ projects: SelectedProject[] }>()
// The first selected project with parts is the tour; the others sit on bone panels, all in selection order.
const tour = computed(() => props.projects.find(project => project.parts?.length))
</script>

<template>
  <section v-if="projects.length" data-selected-work aria-label="Selected work" class="mx-auto max-w-[90rem] space-y-24 px-6 pt-10 lg:space-y-36 lg:px-[3rem] lg:pt-36">
    <template v-for="project in projects" :key="project.path">
      <ProjectTour v-if="project === tour" :project="project" />
      <ProjectFigure v-else :project="project" />
    </template>
  </section>
</template>
