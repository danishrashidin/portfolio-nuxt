<script setup lang="ts">
import type { ProjectRow } from '~/utils/types'

defineProps<{ scope: NonNullable<ProjectRow['scope']>; path: string; title: string }>()
</script>

<template>
  <details class="border-t border-light/7 font-body text-[0.9375rem]">
    <summary class="cursor-pointer list-inside py-3 font-medium tabular-nums text-ink marker:text-accent">{{ scope.value }} {{ scope.label }}</summary>
    <p class="max-w-[55ch] pb-3 text-muted">
      {{ scope.basis }}
      <a :href="path + scope.sourceAnchor" class="font-semibold text-accent no-underline hover:underline">Read the {{ title }} notes</a>.
    </p>
  </details>
</template>
