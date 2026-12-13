<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ image: { src: string; alt: string; width: number; height: number } }>()
</script>

<template>
  <picture class="block">
    <source type="image/webp" :srcset="image.src.replace(/\.\w+$/, '.webp')">
    <img :src="image.src" :alt="image.alt" :width="image.width" :height="image.height" v-bind="$attrs">
  </picture>
</template>
