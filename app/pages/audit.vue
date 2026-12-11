<script setup lang="ts">
const { data: notebook, error } = await useNotebook()
if (error.value) throw error.value
useSeoMeta({ title: 'Portfolio rebuild audit', description: 'A dated check of which project pages could be read on the local Worker without JavaScript.' })
</script>

<template>
  <div class="page-width">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <NotebookMasthead v-if="notebook" :name="notebook.name" :email="notebook.email" archive-link />
    <main id="main-content" class="sheet" tabindex="-1">
      <h1 class="sheet-title">Portfolio rebuild audit</h1>
      <ReadabilityNote detailed />
    </main>
  </div>
</template>
