<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const props = defineProps<{ src: string }>()
const images = useProjectImages()
const webp = computed(() => images[props.src]?.webp)
</script>

<template>
  <picture class="block">
    <source v-if="webp" type="image/webp" :srcset="webp">
    <img :src="src" v-bind="$attrs">
  </picture>
</template>
