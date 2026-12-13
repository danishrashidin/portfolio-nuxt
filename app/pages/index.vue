<script setup lang="ts">
import { arrangeProjects } from '~/utils/arrangeProjects'

const [{ data: profile, error: profileError }, { data: projects, error: projectError }] = await Promise.all([
  useProfile(),
  useAsyncData('home-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC')
    .select('path', 'title', 'description', 'tagline', 'scope', 'featureHeading', 'cover', 'caption', 'parts', 'contributions').all()),
])
if (profileError.value) throw profileError.value
if (projectError.value) throw projectError.value

const contents = computed(() => profile.value && projects.value && arrangeProjects(projects.value, profile.value.selectedPaths))
useSeoMeta({
  title: () => `${profile.value?.name} — ${profile.value?.role}`,
  description: () => profile.value?.intro,
})
</script>

<template>
  <main v-if="profile && contents">
    <a class="skip-link" href="#inside">Skip to the notebook</a>
    <ProfileCover :profile="profile" />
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
      <section id="profile" class="profile-sheet" aria-labelledby="profile-heading" tabindex="-1">
        <div class="page-width sheet">
          <h2 id="profile-heading" class="sheet-title">About {{ profile.name }}</h2>
          <p class="profile-copy">I’m a {{ profile.role }} in {{ profile.location }}. I started working professionally in software in {{ profile.startYear }}.</p>
          <nav aria-label="Contact" class="profile-links">
            <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
            <a :href="profile.github">GitHub</a>
            <a :href="profile.linkedin">LinkedIn</a>
          </nav>
        </div>
      </section>
    </div>
  </main>
</template>
