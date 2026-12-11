<script setup lang="ts">
import type { Notebook } from '~/utils/readerTypes'

defineProps<{ notebook: Notebook }>()
</script>

<template>
  <section class="cover" aria-label="Notebook cover">
    <div class="page-width cover-layout">
      <NotebookMasthead :name="notebook.name" :email="notebook.email" cover />
      <h1 class="cover-title">{{ notebook.headline }}</h1>
      <div class="cover-footer">
        <span class="cover-rule" data-cover-rule aria-hidden="true" />
        <p class="cover-intro">{{ notebook.intro }}</p>
        <a class="open-notebook" href="#inside">Open the notebook</a>
      </div>
    </div>
  </section>
</template>
