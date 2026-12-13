<script setup lang="ts">
import type { ProjectRow } from '~/utils/types'

defineProps<{ project: Pick<ProjectRow, 'scope' | 'path' | 'title'>; compact?: boolean }>()
</script>

<template>
  <details v-if="project.scope" class="min-w-0 wrap-anywhere font-body text-[0.9375rem]" :class="{ 'border-t border-light/7': !compact }">
    <summary
      class="cursor-pointer list-inside py-3 font-medium tabular-nums text-ink marker:text-accent"
      :class="{ 'text-right text-sm': compact }"
    >{{ project.scope.value }} {{ compact && project.scope.unit ? project.scope.unit : project.scope.label }}</summary>
    <p class="max-w-[55ch] pb-3 text-muted">
      {{ project.scope.basis }}
      <a :href="project.path + project.scope.sourceAnchor" class="font-semibold text-accent no-underline hover:underline">Read the {{ project.title }} notes</a>.
    </p>
  </details>
</template>
