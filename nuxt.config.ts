import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { readContent } from './scripts/content'

const root = fileURLToPath(new URL('.', import.meta.url))
const { projects, projectImages } = readContent(root)
const studioOnly = { prerender: false, cache: false, headers: { 'cache-control': 'private, no-store' } } as const
// Legacy addresses from the previous portfolio; permanent, never derived from content.
const legacy = (slug: string) => ({ redirect: { to: `/projects/${slug}`, statusCode: 301 }, prerender: false } as const)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-08',
  srcDir: 'app/',
  css: ['~/assets/css/main.css'],
  appConfig: { projectImages },
  experimental: { viewTransition: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en', class: 'scheme-dark overflow-x-clip bg-paper' },
      bodyAttrs: { class: 'overflow-x-clip bg-paper font-body text-ink-2' },
    },
  },
  vite: { plugins: [tailwindcss()] },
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
    '/projects/1': legacy('carmine'),
    '/projects/2': legacy('qmncteams'),
    '/projects/3': legacy('sentry-apollo-graphql-link'),
    '/projects/4': legacy('carmineui'),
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
        routes: ['/', '/projects', ...projects.map(project => project.path)],
      },
      cloudflare: { deployConfig: true },
    },
  },
})
