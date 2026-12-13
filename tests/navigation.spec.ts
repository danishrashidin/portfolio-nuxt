import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'

const { projects: entries, profile } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path'>[]
  profile: Pick<Collections['profile'], 'name'>
}

const routes = [
  { name: 'home', path: '/', links: ['About', 'Email me'], skip: 'Skip to the work', target: '#inside' },
  { name: 'archive', path: '/projects', links: [profile.name, 'About', 'Email me'], skip: 'Skip to the projects', target: '#main-content' },
  { name: 'write-up', path: entries[0]!.path, links: [profile.name, 'Archive', 'Email me'], skip: 'Skip to the project', target: '#main-content' },
]

for (const route of routes) {
  for (const [width, height] of [[320, 568], [390, 844], [1280, 800]] as const) {
    test(`${route.name}: the navigation is one centred pill that fits at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(route.path)
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const nav = page.getByRole('navigation', { name: 'Site navigation' })
      await expect(nav).toHaveCount(1)
      await expect(nav.getByRole('link')).toHaveText(route.links)

      const box = (await nav.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)

      const rows = await nav.locator('> *').evaluateAll(items => items.map(item => {
        const rect = item.getBoundingClientRect()
        return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
      }))
      for (const [index, item] of rows.entries()) {
        expect(item.top).toBeGreaterThanOrEqual(box.y)
        expect(item.bottom).toBeLessThanOrEqual(box.y + box.height)
        expect(item.left).toBeGreaterThanOrEqual(index ? rows[index - 1]!.right : box.x)
        expect(item.right).toBeLessThanOrEqual(box.x + box.width)
      }
    })
  }

  test(`${route.name}: the navigation stays in place while the page scrolls`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 568 })
    await page.goto(route.path)
    const nav = page.getByRole('navigation', { name: 'Site navigation' })
    const before = (await nav.boundingBox())!
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    expect((await nav.boundingBox())!.y).toBe(before.y)
  })

  test(`${route.name}: the skip link comes first, appears on focus and lands on its target`, async ({ page }) => {
    await page.goto(route.path)
    const skip = page.getByRole('link', { name: route.skip, exact: true })
    await expect(skip).toHaveAttribute('href', route.target)
    await expect(skip).not.toBeInViewport()
    await page.keyboard.press('Tab')
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('navigation', { name: 'Site navigation' }).getByRole('link').first()).toBeFocused()
    await skip.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator(route.target)).toBeFocused()
  })
}

test('the skip link on the home page leaves the selected work below the navigation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Skip to the work', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#inside')).toBeFocused()
  const nav = (await page.getByRole('navigation', { name: 'Site navigation' }).boundingBox())!
  const target = (await page.locator('#inside').boundingBox())!
  expect(target.y).toBeGreaterThanOrEqual(nav.y + nav.height)
})

test('keyboard focus on a navigation link shows an immediate ring', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  const link = page.getByRole('navigation', { name: 'Site navigation' }).getByRole('link').first()
  await expect(link).toBeFocused()
  await expect(link).toHaveCSS('outline-style', 'solid')
  await expect(link).toHaveCSS('transition-duration', '0s')
  expect(await link.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2)
})

test('Wix Madefor is self-hosted, swapped in and fetched once per file', async ({ page, baseURL }) => {
  const requested: string[] = []
  page.on('request', request => { if (request.resourceType() === 'font') requested.push(request.url()) })
  await page.goto('/')
  const faces = await page.evaluate(() => document.fonts.ready.then(() => [...document.fonts]
    .filter(face => face.family.includes('Wix Madefor'))
    .map(face => ({ name: `${face.family.replaceAll('"', '')} ${face.weight}`, display: face.display, loaded: face.status === 'loaded' }))))
  expect(faces.map(face => face.name).sort()).toEqual([
    'Wix Madefor Display 500', 'Wix Madefor Text 400', 'Wix Madefor Text 500', 'Wix Madefor Text 600',
  ])
  expect(faces.every(face => face.display === 'swap')).toBe(true)
  expect(faces.filter(face => face.loaded).map(face => face.name)).toEqual(expect.arrayContaining(['Wix Madefor Text 500', 'Wix Madefor Text 600']))
  expect(requested.sort()).toEqual([
    'wix-madefor-display-latin-500-normal',
    'wix-madefor-text-latin-400-normal',
    'wix-madefor-text-latin-500-normal',
    'wix-madefor-text-latin-600-normal',
  ].map(font => new URL(`/fonts/${font}.woff2`, baseURL).href))
  const preloaded = await page.locator('head link[rel="preload"][as="font"]').evaluateAll(links => links.map(link => (link as HTMLLinkElement).href))
  expect(preloaded.sort()).toEqual(requested)
})
