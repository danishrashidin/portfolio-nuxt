<script setup lang="ts">
import type { SelectedProject } from '~/utils/readerTypes'

defineProps<{ project: SelectedProject }>()
</script>

<template>
  <figure>
    <img class="project-image" :src="project.cover.src" :alt="project.cover.alt" :width="project.cover.width" :height="project.cover.height" loading="lazy" decoding="async">
    <figcaption class="project-caption">
      <h3 class="figure-title"><NuxtLink :to="project.path">{{ project.title }}</NuxtLink></h3>
      <p>{{ project.caption || project.description }}</p>
      <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" />
    </figcaption>
  </figure>
</template>
