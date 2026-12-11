<script setup lang="ts">
import type { Profile } from '~/utils/types'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section class="cover" aria-label="Notebook cover">
    <div class="page-width cover-layout">
      <ProfileMasthead :name="profile.name" :email="profile.email" cover />
      <h1 class="cover-title">{{ profile.headline }}</h1>
      <div class="cover-footer">
        <span class="cover-rule" data-cover-rule aria-hidden="true" />
        <p class="cover-intro">{{ profile.intro }}</p>
        <a class="open-notebook" href="#inside">Open the notebook</a>
      </div>
    </div>
  </section>
</template>
