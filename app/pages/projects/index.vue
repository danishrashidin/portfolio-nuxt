<script setup lang="ts">
const [{ data: profile, error: profileError }, { data: projects, error: projectError }] = await Promise.all([
  useProfile(),
  useAsyncData('archive-project-summaries', () => queryCollection('projects')
    .order('title', 'ASC').select('path', 'title', 'description', 'tagline', 'scope').all()),
])
if (profileError.value) throw profileError.value
if (projectError.value) throw projectError.value

useSeoMeta({
  title: () => `Project archive — ${profile.value?.name}`,
  description: () => `Browse the public project notes by ${profile.value?.name}.`,
})
</script>

<template>
  <div v-if="profile && projects" class="page-width">
    <a class="skip-link" href="#main-content">Skip to the projects</a>
    <ProfileMasthead :name="profile.name" :email="profile.email" />
    <main id="main-content" class="sheet" tabindex="-1">
      <h1 class="sheet-title">Project archive</h1>
      <p class="archive-intro">{{ projects.length }} published {{ projects.length === 1 ? 'entry' : 'entries' }} in this notebook.</p>
      <ProjectIndex :projects="projects" />
    </main>
  </div>
</template>
