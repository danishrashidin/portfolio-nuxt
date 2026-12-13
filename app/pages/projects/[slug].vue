<script setup lang="ts">
import ProjectImage from '~/components/ProjectImage.vue'
import { projectTransitionName } from '~/utils/projectTransitionName'

definePageMeta({ key: route => route.path })
const path = useRoute().path
const [{ data: profile, error: profileError }, { data: project, error: projectError }, { data: skills, error: skillsError }] = await Promise.all([
  useProfile(),
  useAsyncData(`project:${path}`, () => queryCollection('projects').path(path).first()),
  useAsyncData('project-skill-vocabulary', async () => {
    const vocabulary = await queryCollection('skills').select('items').first()
    if (!vocabulary) throw createError({ statusCode: 500, statusMessage: 'Skill vocabulary is unavailable' })
    return Object.fromEntries(vocabulary.items.map(skill => [skill.slug, skill.name])) as Record<string, string>
  }),
])
if (projectError.value) throw projectError.value
if (!project.value) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
if (profileError.value) throw profileError.value
if (skillsError.value) throw skillsError.value

useSeoMeta({
  title: () => `${project.value?.title} — ${profile.value?.name}`,
  description: () => project.value?.description,
})

// The live site is the primary destination; the source takes that place only when it is the one supplied.
const quiet = 'inline-flex min-h-[3rem] items-center rounded-full bg-light/5 px-6 text-[0.9375rem] font-semibold leading-none text-ink no-underline inset-ring-1 inset-ring-light/15 hover:bg-light/10 motion-safe:transition-transform motion-safe:active:scale-[0.97]'
</script>

<template>
  <div v-if="project && skills" class="min-h-svh bg-paper font-body text-ink-2">
    <main id="main-content" class="mx-auto max-w-[84rem] px-6 pb-24 pt-24 focus-visible:-outline-offset-4 lg:px-10 lg:pt-36" tabindex="-1">
      <article>
        <header class="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <h1 :style="{ '--project-transition-name': projectTransitionName(project.path, 'title') }" class="w-fit min-w-0 wrap-break-word text-balance font-display text-[clamp(2.5rem,9vw,4.5rem)] font-medium leading-[1.06] tracking-[-0.022em] text-ink motion-safe:[view-transition-name:var(--project-transition-name)] lg:col-span-2">{{ project.title }}</h1>
          <p class="max-w-[44ch] text-pretty text-[1.1875rem] leading-normal text-muted">{{ project.description }}</p>
          <nav v-if="project.liveUrl || project.sourceUrl" class="mt-2 flex flex-wrap gap-3 lg:mt-0 lg:justify-self-end" aria-label="Project links">
            <a v-if="project.liveUrl" :href="project.liveUrl" class="group pill gap-2">
              Visit project
              <span aria-hidden="true" class="arrow-feedback icon-[lucide--external-link] shrink-0"></span>
            </a>
            <a v-if="project.sourceUrl" :href="project.sourceUrl" class="group gap-2" :class="project.liveUrl ? quiet : 'pill'">
              View source
              <span aria-hidden="true" class="arrow-feedback icon-[lucide--external-link] shrink-0"></span>
            </a>
          </nav>
        </header>
        <figure class="glass mt-10 overflow-clip rounded-card p-3 lg:mt-16">
          <ProjectImage
            v-bind="project.cover" data-project-cover :style="{ '--project-transition-name': projectTransitionName(project.path, 'cover') }"
            class="cover-feedback w-full rounded-inner motion-safe:[view-transition-name:var(--project-transition-name)]"
          />
          <figcaption v-if="project.caption" class="px-2 pb-1 pt-3 text-[0.9375rem] text-muted">{{ project.caption }}</figcaption>
        </figure>
        <ProjectTour v-if="project.parts?.length" :parts="project.parts" :heading="project.featureHeading || 'App tour'" class="mt-16" />
        <ProjectContributions v-if="project.contributions" :contributions="project.contributions" class="mt-16" />
        <div class="mt-16 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <aside v-if="project.scope || project.skills.length" class="glass self-start rounded-card p-6 lg:col-start-2 lg:row-start-1">
            <ScopeNote v-if="project.scope" :scope="project.scope" :path="project.path" :title="project.title" />
            <section v-if="project.skills.length" aria-labelledby="technologies-title" :class="{ 'mt-6': project.scope }">
              <h2 id="technologies-title" class="font-body text-[0.9375rem] font-medium text-muted">Technologies</h2>
              <ul class="mt-3 flex flex-wrap gap-2" aria-label="Technologies">
                <li v-for="slug in project.skills" :key="slug" class="rounded-full bg-light/6 px-3 py-2 text-[0.8125rem] font-medium leading-none text-ink-2 inset-ring-1 inset-ring-light/10">{{ skills[slug] }}</li>
              </ul>
            </section>
          </aside>
          <ContentRenderer data-project-body :value="project" :components="{ img: ProjectImage }" class="prose min-w-0 lg:col-start-1 lg:row-start-1" />
        </div>
      </article>
    </main>
  </div>
</template>
