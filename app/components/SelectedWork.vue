<script setup lang="ts">
import type { SelectedProject } from '~/utils/readerTypes'

const props = defineProps<{ projects: SelectedProject[] }>()
const lead = computed(() => props.projects[0])
</script>

<template>
  <section v-if="lead" class="sheet page-width" data-selected-work aria-labelledby="selected-title">
    <h2 id="selected-title" class="sheet-title">{{ lead.featureHeading || 'Selected work' }}</h2>
    <p v-if="lead.featureHeading" class="sheet-intro">{{ lead.description }}</p>
    <div class="selected-spread">
      <ProjectFigure v-for="project in projects" :key="project.path" :project="project" />
    </div>
  </section>
</template>
