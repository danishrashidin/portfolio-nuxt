<script setup lang="ts">
defineProps<{ name: string; email: string; cover?: boolean; archiveLink?: boolean }>()
</script>

<template>
  <header class="masthead">
    <span v-if="cover" class="mast-name">{{ name }}</span>
    <NuxtLink v-else to="/" class="mast-name">{{ name }}</NuxtLink>
    <nav aria-label="Notebook navigation">
      <NuxtLink v-if="archiveLink" to="/projects">Archive</NuxtLink>
      <a v-else-if="cover" href="#profile">About</a>
      <NuxtLink v-else to="/#profile">About</NuxtLink>
      <a :href="`mailto:${email}`">Email me</a>
    </nav>
  </header>
</template>
