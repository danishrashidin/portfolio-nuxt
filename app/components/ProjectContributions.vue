<script setup lang="ts">
import type { Collections } from '@nuxt/content'

defineProps<{ contributions: NonNullable<Collections['projects']['contributions']> }>()
</script>

<template>
  <section aria-labelledby="contributions-heading" class="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-16">
    <SectionHeading id="contributions-heading">{{ contributions.heading }}</SectionHeading>
    <dl class="border-t border-rule">
      <div v-for="item in contributions.items" :key="item.label" class="grid gap-1 border-b border-rule py-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-10">
        <dt class="font-medium text-ink">{{ item.label }}</dt>
        <dd class="text-muted">{{ item.detail }}</dd>
      </div>
    </dl>
  </section>
</template>
