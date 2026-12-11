<script setup lang="ts">
defineProps<{ detailed?: boolean }>()

// The inventory today may differ from the one recorded by this measurement.
const { data: reports, error } = await useAsyncData('project-readability-audit', () => queryCollection('audits').all())
if (error.value) throw error.value
const report = computed(() => reports.value?.[0])
const passing = computed(() => report.value?.results.filter(row => row.passed).length)
const date = computed(() => report.value && new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(new Date(report.value.testedAt)))
const checkLabels = [
  ['title', 'Article title'], ['body', 'Markdown write-up'], ['cover', 'Local cover image'], ['independent', 'No off-origin requests'],
] as const
</script>

<template>
  <div v-if="detailed" class="audit-evidence">
    <template v-if="report">
      <p class="audit-summary">
        On <time :datetime="report.testedAt">{{ date }}</time>, <strong>{{ passing }} of {{ report.results.length }}</strong>
        project pages passed the readability check with JavaScript off.
      </p>
      <section class="audit-section" aria-labelledby="audit-method">
        <h2 id="audit-method">How the pages were tested</h2>
        <p>{{ report.environment }}</p>
        <p>{{ report.method }}</p>
      </section>
      <section class="audit-section" aria-labelledby="audit-results">
        <h2 id="audit-results">Pages tested</h2>
        <p>These are the paths in the archive on the test date, not a live count.</p>
        <ul class="audit-rows">
          <li v-for="row in report.results" :key="row.path" class="audit-row">
            <NuxtLink :to="row.path" class="audit-path">{{ row.path }}</NuxtLink>
            <details class="audit-checks">
              <summary>{{ row.passed ? 'Passed' : 'Failed' }}<span class="audit-http"> · {{ row.checks.status === null ? 'No HTTP response' : `HTTP ${row.checks.status}` }}</span></summary>
              <dl class="check-list">
                <div v-for="[key, label] in checkLabels" :key="key"><dt>{{ label }}</dt><dd>{{ row.checks[key] ? 'Pass' : 'Fail' }}</dd></div>
              </dl>
            </details>
            <p v-if="row.reason" class="audit-reason">{{ row.reason }}</p>
          </li>
        </ul>
      </section>
    </template>
    <p v-else class="audit-summary">No readability audit has been recorded yet.</p>
  </div>
  <section v-else-if="report" class="audit-sheet" aria-labelledby="readability-note">
    <div class="sheet page-width">
      <h2 id="readability-note" class="sheet-title">Portfolio rebuild audit</h2>
      <p class="sheet-intro">
        On <time :datetime="report.testedAt">{{ date }}</time>, {{ passing }} of {{ report.results.length }} project pages passed
        a readability check on the local Worker with JavaScript off.
      </p>
      <NuxtLink to="/audit" class="read-index audit-link">Read the method and page results</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.audit-evidence { max-width: 70ch; }
.audit-summary { margin-block-start: var(--space-s); max-width: 54ch; font-size: var(--intro-size); line-height: 1.5; }
.audit-section { margin-block-start: var(--space-xl); }
.audit-section h2 { font-size: var(--title-size); }
.audit-section p { margin-block-start: var(--space-s); color: var(--muted); }
.audit-link { margin-block-start: var(--space-xs); }
.audit-rows { list-style: none; margin-block-start: var(--space-l); padding: 0; border-block-end: 1px solid var(--rule); }
.audit-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(13rem, auto); align-items: baseline; column-gap: var(--space-m); padding-block: var(--space-s); border-block-start: 1px solid var(--rule); }
.audit-path { overflow-wrap: anywhere; }
.audit-checks { font-variant-numeric: tabular-nums; }
.audit-checks summary { cursor: pointer; padding-block: .5rem; }
.audit-http { color: var(--muted); }
.check-list { font-size: .9375rem; margin-block-start: var(--space-xs); }
.check-list div { display: flex; justify-content: space-between; gap: var(--space-s); }
.check-list dt { color: var(--muted); }
.audit-reason { grid-column: 1 / -1; overflow-wrap: anywhere; }
@media (max-width: 42rem) {
  .audit-row { grid-template-columns: minmax(0, 1fr); }
  .check-list { max-width: 18rem; }
}
</style>
