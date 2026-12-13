<script setup lang="ts">
import type { Collections } from '@nuxt/content'

defineProps<{ parts: NonNullable<Collections['projects']['parts']>, heading: string }>()
const chosen = ref(0)
const interactive = ref(false)
onMounted(() => { interactive.value = true })
</script>

<template>
  <section aria-label="App tour" class="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-16">
    <div>
      <SectionHeading>{{ heading }}</SectionHeading>
      <ol class="mt-10 border-t border-rule">
        <li v-for="(part, index) in parts" :key="part.name" class="border-b border-rule">
          <button v-if="interactive" type="button" :aria-pressed="index === chosen" class="group flex min-h-[3rem] w-full items-center gap-4 py-3 text-left font-medium text-ink-2 hover:text-ink aria-pressed:text-ink" @click="chosen = index">
            <span aria-hidden="true" class="size-2 shrink-0 rounded-full group-aria-pressed:bg-accent" />
            {{ part.name }}
          </button>
          <span v-else class="block py-3 pl-6 font-medium text-ink-2">{{ part.name }}</span>
          <p v-if="!interactive || index === chosen" class="-mt-2 pb-4 pl-6 text-[0.9375rem] text-muted">{{ part.line }}</p>
        </li>
      </ol>
    </div>
    <!-- Stack the screenshots in one cell so a shorter screenshot does not shrink the frame. -->
    <figure class="glass rounded-card p-3">
      <div class="grid">
        <div v-for="(part, index) in parts" :key="part.name" class="col-start-1 row-start-1 self-center" :class="{ invisible: index !== chosen }">
          <ProjectImage v-bind="part.screenshot" class="h-auto w-full rounded-inner" loading="lazy" decoding="async" />
        </div>
      </div>
    </figure>
  </section>
</template>
