<script setup lang="ts">
definePageMeta({ key: route => route.path })
const path = useRoute().path
const [{ data: notebook, error: notebookError }, { data: project, error: projectError }, { data: skills, error: skillsError }] = await Promise.all([
  useNotebook(),
  useAsyncData(`project:${path}`, () => queryCollection('projects').path(path).first()),
  useAsyncData('project-skill-vocabulary', async () => {
    const vocabulary = await queryCollection('skills').select('items').first()
    if (!vocabulary) throw createError({ statusCode: 500, statusMessage: 'Skill vocabulary is unavailable' })
    return Object.fromEntries(vocabulary.items.map(skill => [skill.slug, skill.name])) as Record<string, string>
  }),
])
if (projectError.value) throw projectError.value
if (!project.value) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
if (notebookError.value) throw notebookError.value
if (skillsError.value) throw skillsError.value

useSeoMeta({
  title: () => `${project.value?.title} — ${notebook.value?.name}`,
  description: () => project.value?.description,
})
</script>

<template>
  <div v-if="notebook && project && skills" class="page-width">
    <a class="skip-link" href="#main-content">Skip to the project</a>
    <NotebookMasthead :name="notebook.name" :email="notebook.email" archive-link />
    <main id="main-content" tabindex="-1">
      <article>
        <header class="article-header">
          <h1 class="article-title">{{ project.title }}</h1>
          <p class="article-summary">{{ project.description }}</p>
          <nav v-if="project.liveUrl || project.sourceUrl" class="article-links" aria-label="Project links">
            <a v-if="project.liveUrl" :href="project.liveUrl">Visit project</a>
            <a v-if="project.sourceUrl" :href="project.sourceUrl">View source</a>
          </nav>
        </header>
        <figure class="article-cover">
          <img class="project-image" data-project-cover :src="project.cover.src" :alt="project.cover.alt" :width="project.cover.width" :height="project.cover.height">
          <figcaption v-if="project.caption">{{ project.caption }}</figcaption>
        </figure>
        <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" />
        <section v-if="project.skills.length" class="article-details" aria-labelledby="technologies-title">
          <h2 id="technologies-title">Technologies</h2>
          <ul class="skill-list" aria-label="Technologies">
            <li v-for="slug in project.skills" :key="slug">{{ skills[slug] }}</li>
          </ul>
        </section>
        <ContentRenderer data-project-body :value="project" class="article-prose" />
      </article>
    </main>
  </div>
</template>
