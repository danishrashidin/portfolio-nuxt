<script setup lang="ts">
import { arrangeNotebook } from '~/utils/arrangeNotebook'

const [{ data: notebook, error: notebookError }, { data: projects, error: projectError }] = await Promise.all([
  useNotebook(),
  useAsyncData('notebook-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC')
    .select('path', 'title', 'description', 'scope', 'featureHeading', 'cover', 'caption').all()),
])
if (notebookError.value) throw notebookError.value
if (projectError.value) throw projectError.value

const contents = computed(() => notebook.value && projects.value && arrangeNotebook(projects.value, notebook.value.selectedPaths))
useSeoMeta({
  title: () => `${notebook.value?.name} — ${notebook.value?.role}`,
  description: () => notebook.value?.intro,
})
</script>

<template>
  <main v-if="notebook && contents">
    <a class="skip-link" href="#inside">Skip to the notebook</a>
    <NotebookCover :notebook="notebook" />
    <div id="inside" class="inside" tabindex="-1">
      <span class="bookmark" data-bookmark aria-hidden="true" />
      <SelectedWork :projects="contents.selected" />
      <section class="archive-sheet" aria-labelledby="archive-heading">
        <div class="page-width sheet">
          <div class="index-heading">
            <h2 id="archive-heading" class="sheet-title">{{ contents.archive.length }} {{ contents.archive.length === 1 ? 'project' : 'projects' }} in the archive</h2>
            <NuxtLink class="read-index" to="/projects">Browse the archive</NuxtLink>
          </div>
          <ProjectIndex :projects="contents.archive" nested />
        </div>
      </section>
      <ReadabilityNote />
      <section id="profile" class="profile-sheet" aria-labelledby="profile-heading" tabindex="-1">
        <div class="page-width sheet">
          <h2 id="profile-heading" class="sheet-title">About {{ notebook.name }}</h2>
          <p class="profile-copy">I’m a {{ notebook.role }} in {{ notebook.location }}. I started working professionally in software in {{ notebook.startYear }}.</p>
          <nav aria-label="Contact" class="profile-links">
            <a :href="`mailto:${notebook.email}`">{{ notebook.email }}</a>
            <a :href="notebook.github">GitHub</a>
            <a :href="notebook.linkedin">LinkedIn</a>
          </nav>
        </div>
      </section>
    </div>
  </main>
</template>
