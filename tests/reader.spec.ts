import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'
import { arrangeProjects } from '../app/utils/arrangeProjects'

const { projects: entries, profile, skills } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'description' | 'tagline' | 'cover' | 'parts' | 'skills' | 'scope' | 'liveUrl' | 'sourceUrl'>[]
  profile: Pick<Collections['profile'], 'headline' | 'intro' | 'email' | 'selectedPaths'>
  skills: Pick<Collections['skills'], 'items'>
}

for (const [width, height] of [[320, 568], [390, 844], [1280, 800]] as const) {
  test(`the introduction is the first screen at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const intro = page.getByRole('region', { name: 'Introduction' })
    const action = intro.getByRole('link', { name: 'See the work', exact: true })
    const measure = await page.evaluate(() => ({
      insideTop: document.getElementById('inside')!.getBoundingClientRect().top,
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }))
    if (width >= 960) expect(measure.insideTop).toBeGreaterThanOrEqual(height - 1)
    else expect(measure.insideTop).toBeLessThan(height)
    expect(measure.scrollWidth).toBe(measure.viewportWidth)
    const nav = (await page.getByRole('navigation', { name: 'Site navigation' }).boundingBox())!
    const headline = intro.getByRole('heading', { level: 1 })
    await expect(headline).toHaveText(profile.headline)
    for (const visible of [headline, intro.getByText(profile.intro, { exact: true }), action]) {
      const box = (await visible.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(nav.y + nav.height)
      expect(box.y + box.height).toBeLessThanOrEqual(height)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    await expect(intro.getByRole('link', { name: 'Email me', exact: true })).toHaveAttribute('href', `mailto:${profile.email}`)
    await action.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/#inside$/)
    await expect(page.locator('#inside')).toBeFocused()
  })
}

test.describe('the Projects list', () => {
  test('sits beside the introduction on a wide screen and lists every archive project with its facts', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const list = page.locator('[data-project-index]')
    await expect(list).toHaveCount(1)
    const intro = (await page.getByRole('region', { name: 'Introduction' }).getByRole('heading', { level: 1 }).boundingBox())!
    const box = (await list.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(intro.x + intro.width)
    expect(box.y + box.height).toBeLessThanOrEqual(800)
    const hrefs = await list.locator('li h2 a').evaluateAll(links => links.map(link => link.getAttribute('href')))
    expect(hrefs).toEqual(entries.map(entry => entry.path))
    for (const entry of entries) {
      const row = page.locator('[data-project-index] li').filter({ has: page.getByRole('link', { name: entry.title, exact: true }) })
      await expect(row).toContainText(entry.tagline || entry.description)
      const status = entry.liveUrl ? 'Live site' : entry.sourceUrl ? 'Open source' : null
      for (const word of ['Live site', 'Open source']) {
        if (word === status) await expect(row).toContainText(word)
        else await expect(row).not.toContainText(word)
      }
      if (entry.scope) await expect(row).toContainText(`${entry.scope.value} ${entry.scope.unit ?? ''}`.trim())
    }
    await expect(page.getByRole('link', { name: 'Browse the archive', exact: true })).toHaveAttribute('href', '/projects')
  })

  test('renders after the selected work on a phone, as the one list on the page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.locator('[data-project-index]')).toHaveCount(1)
    const list = (await page.locator('[data-project-index]').boundingBox())!
    const selected = (await page.locator('[data-selected-work]').boundingBox())!
    expect(list.y).toBeGreaterThanOrEqual(selected.y + selected.height - 1)
  })
})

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

test.describe('the screenshot wall', () => {
  test('is decorative and shows every project cover and part screenshot', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('[data-wall]').evaluate(wall => wall.closest('[aria-hidden="true"]') !== null)).toBe(true)
    const shown = await page.locator('[data-wall] img').evaluateAll(images => images.map(image => image.getAttribute('src')))
    const expected = new Set(entries.flatMap(entry => [entry.cover.src, ...(entry.parts ?? []).map(part => part.screenshot.src)]))
    expect(shown.sort()).toEqual([...expected].sort())
    const webp = await page.locator('[data-wall] picture source').evaluateAll(sources => sources.map(source => `${source.getAttribute('type')} ${source.getAttribute('srcset')}`))
    expect(webp.sort()).toEqual([...expected].map(src => `image/webp ${src.replace(/\.png$/, '.webp')}`).sort())
  })

  test('drifts about 8% over 48 seconds when motion is allowed', async ({ page }) => {
    await page.goto('/')
    const drifting = await page.locator('[data-wall] > div').evaluateAll(columns => columns.map(column => getComputedStyle(column).animationDuration))
    expect(drifting).toContain('48s')
  })

  test.describe('without animation', () => {
    test.use({ reducedMotion: 'reduce' })
    test('rests still', async ({ page }) => {
      await page.goto('/#inside')
      const columns = await page.locator('[data-wall] > div').all()
      expect(columns.length).toBeGreaterThan(0)
      for (const column of columns) await expect(column).toHaveCSS('animation-name', 'none')
    })
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the introduction opens natively and the full archive remains accessible', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(profile.intro, { exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'See the work', exact: true }).click()
    await expect(page).toHaveURL(/\/#inside$/)
    await page.getByRole('link', { name: 'Browse the archive', exact: true }).click()
    const links = await page.locator('[data-project-index] li h2 a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(links.sort()).toEqual(entries.map(entry => entry.path).sort())
  })
})
