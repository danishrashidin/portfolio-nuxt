import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { readCatalogue } from './scripts/catalogue.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const { projects } = readCatalogue(root)
const hasAudit = existsSync(new URL('./content/audits/project-readability.json', import.meta.url))
const studioOnly = { prerender: false, cache: false, headers: { 'cache-control': 'private, no-store' } } as const
const databaseId = process.env.PORTFOLIO_D1_ID

export default defineNuxtConfig({
  compatibilityDate: '2026-12-08',
  srcDir: 'app/',
  css: ['~/assets/css/notebook.css'],
  modules: [
    '@nuxt/content',
    ['nuxt-studio', {
      ai: false,
      repository: { provider: 'github', owner: 'danishrashidin', repo: 'portfolio-nuxt', branch: 'main', private: false },
    }],
  ],
  content: { experimental: { sqliteConnector: 'native' } },
  runtimeConfig: { public: { siteUrl: 'https://danishrashidin.com' } },
  routeRules: {
    ...Object.fromEntries(projects.filter(project => project.legacyId != null).map(project => [
      `/projects/${project.legacyId}`, { redirect: { to: project.path, statusCode: 301 }, prerender: false },
    ])),
    '/audit': { prerender: hasAudit },
    '/_studio': studioOnly,
    '/__nuxt_studio/**': studioOnly,
    '/sw.js': studioOnly,
  },
  // The dev server keeps its native SQLite and Studio filesystem editing. Only the
  // production artifact uses D1, including when that artifact runs on local Wrangler.
  $production: {
    content: { database: { type: 'd1', bindingName: 'DB' } },
    nitro: {
      preset: 'cloudflare_module',
      prerender: {
        crawlLinks: false, failOnError: true,
        routes: ['/', '/projects', ...projects.map(project => project.path), ...(hasAudit ? ['/audit'] : [])],
      },
      cloudflare: {
        deployConfig: true,
        wrangler: {
          name: 'portfolio-nuxt',
          d1_databases: [{ binding: 'DB', ...(databaseId ? { database_id: databaseId } : {}) }],
          assets: {
            html_handling: 'drop-trailing-slash', not_found_handling: 'none',
            run_worker_first: ['/_studio', '/__nuxt_studio/*', '/sw.js', '/__nuxt_content/*/query'],
          },
          observability: { enabled: true, redact_query_string: true, traces: { enabled: true, head_sampling_rate: 0.01 } },
        },
      },
    },
  },
})
