<script setup lang="ts">
import type { ProjectRow } from '~/utils/readerTypes'

defineProps<{ scope: NonNullable<ProjectRow['scope']>; path: string; title: string }>()
</script>

<template>
  <details class="scope-note">
    <summary>{{ scope.value }} {{ scope.label }}</summary>
    <p>
      {{ scope.basis }}
      <a :href="path + scope.sourceAnchor">Read the {{ title }} notes</a>.
    </p>
  </details>
</template>
