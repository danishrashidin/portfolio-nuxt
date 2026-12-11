<script setup lang="ts">
const [{ data: notebook, error: notebookError }, { data: projects, error: projectError }] = await Promise.all([
  useNotebook(),
  useAsyncData('archive-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC').select('path', 'title', 'description', 'scope').all()),
])
if (notebookError.value) throw notebookError.value
if (projectError.value) throw projectError.value

useSeoMeta({
  title: () => `Project archive — ${notebook.value?.name}`,
  description: () => `Browse the public project notes by ${notebook.value?.name}.`,
})
</script>

<template>
  <div v-if="notebook && projects" class="page-width">
    <a class="skip-link" href="#main-content">Skip to the projects</a>
    <NotebookMasthead :name="notebook.name" :email="notebook.email" />
    <main id="main-content" class="sheet" tabindex="-1">
      <h1 class="sheet-title">Project archive</h1>
      <p class="archive-intro">{{ projects.length }} published {{ projects.length === 1 ? 'entry' : 'entries' }} in this notebook.</p>
      <ProjectIndex :projects="projects" />
    </main>
  </div>
</template>
