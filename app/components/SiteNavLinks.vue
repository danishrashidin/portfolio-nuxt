<script setup lang="ts">
const { home, inline } = defineProps<{ home: boolean, inline?: boolean }>()
const emit = defineEmits<{ select: [] }>()
const destinations = computed(() => [
  { label: 'Projects', to: '/projects', icon: 'icon-[lucide--folder]' },
  { label: 'About', to: home ? '#profile' : '/#profile', external: home, icon: 'icon-[lucide--user]' },
])
</script>

<template>
  <NuxtLink
    v-for="{ label, to, external, icon } in destinations"
    :key="label"
    :to="to"
    :external="external"
    :class="{ 'justify-center max-sm:hidden': inline }"
    class="pill-feedback inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center gap-2 rounded-full px-4 no-underline hover:bg-light/10 aria-[current=page]:bg-light/10"
    @click="emit('select')"
  >
    <span aria-hidden="true" :class="icon" class="shrink-0"></span>
    {{ label }}
  </NuxtLink>
</template>
