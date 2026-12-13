<script setup lang="ts">
import type { SelectedProject } from '~/utils/types'

defineProps<{ project: SelectedProject }>()
</script>

<template>
  <section v-if="project.contributions" aria-labelledby="contributions-heading" class="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-16">
    <div>
      <SectionHeading id="contributions-heading">{{ project.contributions.heading }}</SectionHeading>
      <NuxtLink :to="project.path" class="mt-6 inline-flex min-h-[2.75rem] items-center font-semibold text-accent no-underline hover:underline">Read the {{ project.title }} notes</NuxtLink>
    </div>
    <dl class="border-t border-rule">
      <div v-for="item in project.contributions.items" :key="item.label" class="grid gap-1 border-b border-rule py-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-10">
        <dt class="font-medium text-ink">{{ item.label }}</dt>
        <dd class="text-muted">{{ item.detail }}</dd>
      </div>
    </dl>
  </section>
</template>
