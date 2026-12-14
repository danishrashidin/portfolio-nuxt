<script setup lang="ts">
import type { Profile } from '~/utils/types'

defineProps<{ profile: Profile }>()
const link = 'inline-flex min-h-[2.75rem] items-center gap-2 no-underline hover:underline'
</script>

<template>
  <section id="profile" aria-labelledby="profile-heading" tabindex="-1" class="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-16">
    <div>
      <SectionHeading id="profile-heading">Email is the quickest way to reach me.</SectionHeading>
      <p class="mt-4 max-w-[36ch] text-[1.1875rem] text-muted">GitHub and LinkedIn have the rest.</p>
    </div>
    <div class="well grid place-items-center rounded-card px-4 py-10 lg:px-[8%] lg:py-[4.5rem]">
      <div class="@container w-full max-w-[32.5rem] rounded-card bg-card p-4 shadow-well lg:p-10">
        <div class="flex items-center gap-4">
          <img v-if="profile.portrait" :src="profile.portrait.src" :alt="profile.portrait.alt" :width="profile.portrait.width" :height="profile.portrait.height" loading="lazy" decoding="async" class="size-[3.5rem] shrink-0 rounded-full object-cover ring-1 ring-well-rule lg:size-[4.5rem]">
          <div class="min-w-0">
            <h3 class="font-display text-2xl font-medium leading-[1.06] tracking-[-0.01em]">{{ profile.name }}</h3>
            <p class="mt-1 text-well-muted">{{ profile.role }}, {{ profile.location }}</p>
          </div>
        </div>
        <a :href="`mailto:${profile.email}`" class="mt-6 block border-t border-well-rule pt-4 font-display text-[length:min(1.625rem,7.5cqi)] font-medium leading-[1.2] tracking-[-0.015em] wrap-anywhere no-underline hover:underline">{{ profile.email }}</a>
        <p class="mt-3 flex gap-6 font-medium">
          <a :href="profile.github" :class="link">
            <span aria-hidden="true" class="icon-[simple-icons--github] shrink-0"></span>
            GitHub
          </a>
          <a :href="profile.linkedin" :class="link">
            <span aria-hidden="true" class="icon-[simple-icons--linkedin] shrink-0"></span>
            LinkedIn
          </a>
        </p>
      </div>
    </div>
  </section>
</template>
