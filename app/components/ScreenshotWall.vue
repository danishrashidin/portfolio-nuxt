<script setup lang="ts">
import type { Collections } from '@nuxt/content'

const props = defineProps<{ projects: Pick<Collections['projects'], 'cover' | 'parts'>[] }>()
// Each cover and part screenshot once, dealt across three columns; the outer two drift.
const columns = computed(() => {
  const images = [...new Map(props.projects.flatMap(({ cover, parts }) => [cover, ...(parts ?? []).map(part => part.screenshot)]).map(image => [image.src, image])).values()]
  return ['motion-safe:animate-drift', 'mt-24', 'mt-10 motion-safe:animate-drift'].map((classes, column) => ({ classes, images: images.filter((_, index) => index % 3 === column) }))
})
</script>

<template>
  <div aria-hidden="true" class="absolute inset-0 row-start-1 row-end-2 overflow-hidden bg-paper">
    <div data-wall class="absolute inset-[-10%_-30%_40%_-10%] grid -rotate-8 grid-cols-3 gap-4 lg:inset-[-20%_-10%_-20%_30%]">
      <div v-for="column in columns" :key="column.classes" class="grid content-start gap-4" :class="column.classes">
        <ProjectImage v-for="image in column.images" :key="image.src" :image="image" alt="" class="h-auto w-full rounded-inner ring-1 ring-light/10" />
      </div>
    </div>
    <div class="absolute inset-0 bg-linear-to-b from-paper/55 to-paper to-42% lg:bg-linear-to-r lg:from-paper lg:from-34% lg:via-paper/70 lg:via-60% lg:to-paper/45 lg:to-100%" />
    <div class="absolute inset-0 bg-linear-to-b from-transparent from-75% to-paper" />
  </div>
</template>
