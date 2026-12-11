import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { readCatalogue } from '../scripts/catalogue.mjs'

const projects: { path: string; title: string; legacyId?: number }[] =
  readCatalogue(fileURLToPath(new URL('../', import.meta.url))).projects
// These four bookmarks are permanent even if a future edit accidentally removes an ID.
const bookmarks: Record<string, string> = {
  ...Object.fromEntries(projects.filter(p => p.legacyId != null).map(p => [p.legacyId, p.path])),
  1: '/projects/carmine', 2: '/projects/qmncteams', 3: '/projects/sentry-apollo-graphql-link', 4: '/projects/carmineui',
}
test.use({ javaScriptEnabled: false, trace: 'off' })

for (const [id, path] of Object.entries(bookmarks)) {
  test(`legacy project ${id} permanently redirects to ${path}`, async ({ request, page }) => {
    const legacyPath = `/projects/${id}`
    const redirect = await request.get(legacyPath, { maxRedirects: 0 })
    expect([301, 308]).toContain(redirect.status())
    expect(new URL(redirect.headers().location!, redirect.url()).href).toBe(new URL(path, redirect.url()).href)

    const article = await page.goto(legacyPath)
    expect(article?.status()).toBe(200)
    await expect(page.locator('article h1')).toHaveText(projects.find(p => p.path === path)!.title)
  })
}

for (const path of ['/projects/99999', '/projects/not-a-real-project']) {
  test(`returns a real 404 for ${path}`, async ({ request }) => {
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(404)
  })
}

test('the local Worker queries the packaged projects through its D1 binding', async ({ request }) => {
  const result = await request.post('/__nuxt_content/projects/query', {
    data: { sql: 'SELECT "path", "title" FROM _content_projects ORDER BY "path" ASC' },
  })
  expect(result.status()).toBe(200)
  const expected = projects.map(({ path, title }) => ({ path, title })).sort((a, b) => a.path.localeCompare(b.path))
  expect(await result.json()).toEqual(expected)
})

test('incomplete production authentication closes Studio without taking down the reader', async ({ request, page }) => {
  for (const path of ['/_studio', '/__nuxt_studio/auth/github', '/__nuxt_studio/auth/session', '/sw.js']) {
    const response = await request.get(path, { maxRedirects: 0 })
    // Never include a Studio response body, session, or OAuth redirect in a failure message.
    expect(response.status(), path).toBe(503)
    expect(response.headers()['cache-control'], path).toContain('no-store')
  }

  expect((await page.goto('/projects/carmine'))?.status()).toBe(200)
  await expect(page.locator('article h1')).toHaveText(projects.find(p => p.path === '/projects/carmine')!.title)
})
