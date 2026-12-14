<script setup lang="ts">
const images = useProjectImages()
const sources = Object.keys(images)
const columns = [0, 1, 2].map(column => sources.filter((_, index) => index % 3 === column))
const passes = 5
</script>

<template>
  <div aria-hidden="true" class="absolute inset-0 overflow-hidden bg-paper">
    <div data-wall :style="{ '--wall-passes': passes }" class="absolute inset-[-10%_-30%_40%_-10%] grid -rotate-8 grid-cols-3 items-start gap-4 lg:inset-[-20%_-10%_-20%_30%] lg:[container-type:size]">
      <div v-for="(column, index) in columns" :key="index" class="nth-2:mt-10 nth-3:mt-6 motion-safe:animate-marquee nth-2:motion-safe:[animation-direction:reverse]">
        <div v-for="pass in passes" :key="pass" class="grid gap-4 pb-4 lg:min-h-[calc(100cqh/(var(--wall-passes)_-_2))]">
          <ProjectImage v-for="src in column" :key="src" :src="src" :width="images[src]?.width" :height="images[src]?.height" :data-wall-copy="pass > 1 ? '' : undefined" alt="" class="h-auto w-full rounded-inner ring-1 ring-light/10 lg:h-full lg:object-cover" />
        </div>
      </div>
    </div>
    <div class="absolute inset-0 bg-linear-to-b from-paper/55 to-paper to-42% lg:bg-linear-to-r lg:from-paper lg:from-[max(32rem,calc(50%_-_13rem))] lg:via-paper/55 lg:via-65% lg:to-paper/25 lg:to-100%" />
    <div class="absolute inset-0 bg-linear-to-b from-transparent from-75% to-paper lg:from-[85%]" />
  </div>
</template>
