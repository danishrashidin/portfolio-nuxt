import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readCatalogue } from '../scripts/catalogue.mjs'
import { arrangeProjects } from '../app/utils/arrangeProjects'

const { projects: entries, profile, skills } = readCatalogue(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'cover' | 'skills' | 'scope' | 'liveUrl' | 'sourceUrl'>[]
  profile: Pick<Collections['profile'], 'headline' | 'intro' | 'email' | 'selectedPaths'>
  skills: Pick<Collections['skills'], 'items'>
}

for (const [width, height] of [[320, 568], [390, 844], [1280, 800]] as const) {
  test(`the complete cover is the first screen at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const action = page.getByRole('link', { name: 'Open the notebook', exact: true })
    const measure = await page.evaluate(() => ({
      insideTop: document.getElementById('inside')!.getBoundingClientRect().top,
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }))
    const bounds = await action.boundingBox()
    expect(measure.insideTop).toBeGreaterThanOrEqual(height - 1)
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(height + 1)
    expect(measure.scrollWidth).toBe(measure.viewportWidth)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.headline)
    await expect(page.getByRole('link', { name: 'Email me', exact: true }).first()).toHaveAttribute('href', `mailto:${profile.email}`)
    await action.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/#inside$/)
    await expect(page.locator('#inside')).toBeFocused()
  })
}

test('the selected sheets follow the profile selection; scope links open the cited project section', async ({ page }) => {
  await page.goto('/#inside')
  const featured = page.locator('[data-selected-work] figure h3 a')
  await expect(page.locator('[data-selected-work]')).toHaveCount(profile.selectedPaths.length ? 1 : 0)
  expect(await featured.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(profile.selectedPaths)
  const cited = profile.selectedPaths.map(path => entries.find(entry => entry.path === path)!).find(entry => entry.scope)
  if (!cited) return
  const figure = page.locator('[data-selected-work] figure').filter({ has: page.getByRole('link', { name: cited.title, exact: true }) })
  const details = figure.locator('details')
  await details.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(details).toHaveJSProperty('open', true)
  const source = details.getByRole('link')
  await expect(source).toHaveAttribute('href', cited.path + cited.scope!.sourceAnchor)
  await source.click()
  await expect(page.locator('article h1')).toHaveText(cited.title)
  await expect(page.locator(':target')).toBeVisible()
})

test('a reordered or empty selection cannot reorder or remove archive links', () => {
  const archive = [{ path: '/projects/one' }, { path: '/projects/two' }, { path: '/projects/three' }]
  const reordered = arrangeProjects(archive, ['/projects/three', '/projects/one'])
  expect(reordered.selected.map(entry => entry.path)).toEqual(['/projects/three', '/projects/one'])
  expect(reordered.archive.map(entry => entry.path)).toEqual(['/projects/one', '/projects/two', '/projects/three'])
  const empty = arrangeProjects(archive, [])
  expect(empty.selected).toEqual([])
  expect(empty.archive.map(entry => entry.path)).toEqual(['/projects/one', '/projects/two', '/projects/three'])
})

test('each archive link opens its own write-up, cover, technologies and supplied links', async ({ page }) => {
  await page.goto('/projects')
  const listed = await page.locator('[data-project-index] li h2 a').evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(listed.sort()).toEqual(entries.map(entry => entry.path).sort())
  for (const entry of entries) {
    await page.locator('[data-project-index]').getByRole('link', { name: entry.title, exact: true }).click()
    await expect(page.locator('article h1')).toHaveText(entry.title)
    await expect(page).toHaveTitle(new RegExp(entry.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    const canonical = await page.locator('head link[rel="canonical"]').getAttribute('href')
    expect(new URL(canonical!).pathname).toBe(entry.path)
    await expect(page.locator('[data-project-body]')).toContainText(/\S/)
    const cover = page.locator('img[data-project-cover]')
    await expect(cover).toHaveAttribute('src', entry.cover.src)
    await expect(cover).toHaveAttribute('alt', entry.cover.alt)
    await cover.evaluate(async el => (el as HTMLImageElement).decode())
    await expect(page.locator('[aria-label="Technologies"] li')).toHaveText(entry.skills.map(slug => skills.items.find(skill => skill.slug === slug)!.name))
    if (entry.liveUrl) await expect(page.getByRole('link', { name: 'Visit project', exact: true })).toHaveAttribute('href', entry.liveUrl)
    if (entry.sourceUrl) await expect(page.getByRole('link', { name: 'View source', exact: true })).toHaveAttribute('href', entry.sourceUrl)
    await page.goBack()
  }
})

test.describe('without animation', () => {
  test.use({ reducedMotion: 'reduce' })
  test('the cover rule and targeted bookmark rest in their finished states', async ({ page }) => {
    await page.goto('/#inside')
    for (const selector of ['[data-cover-rule]', '[data-bookmark]']) {
      await expect(page.locator(selector)).toHaveCSS('animation-name', 'none')
      await expect(page.locator(selector)).toHaveCSS('transform', 'none')
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the cover opens natively and the full archive remains accessible', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(profile.intro, { exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Open the notebook', exact: true }).click()
    await expect(page).toHaveURL(/\/#inside$/)
    await page.getByRole('link', { name: 'Browse the archive', exact: true }).click()
    const links = await page.locator('[data-project-index] li h2 a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(links.sort()).toEqual(entries.map(entry => entry.path).sort())
  })
})
