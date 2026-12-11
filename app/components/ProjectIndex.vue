<script setup lang="ts">
import type { ProjectRow } from '~/utils/readerTypes'

defineProps<{ projects: ProjectRow[]; nested?: boolean }>()
</script>

<template>
  <ul class="project-index" data-project-index>
    <li v-for="project in projects" :key="project.path">
      <component :is="nested ? 'h3' : 'h2'" class="index-title"><NuxtLink :to="project.path">{{ project.title }}</NuxtLink></component>
      <div class="index-description">
        <p>{{ project.description }}</p>
        <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" />
      </div>
    </li>
  </ul>
</template>
