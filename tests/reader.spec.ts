import { expect, test, type Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'
import { arrangeProjects } from '../app/utils/arrangeProjects'
import { expectProjectImage } from './project-image'

const { projects: entries, profile, skills } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'description' | 'tagline' | 'cover' | 'caption' | 'parts' | 'contributions' | 'skills' | 'scope' | 'liveUrl' | 'sourceUrl'>[]
  profile: Pick<Collections['profile'], 'name' | 'role' | 'location' | 'headline' | 'intro' | 'email' | 'github' | 'linkedin' | 'portrait' | 'selectedPaths'>
  skills: Pick<Collections['skills'], 'items'>
}

const selected = profile.selectedPaths.map(path => entries.find(entry => entry.path === path)!)
const tour = selected[0]?.parts?.length ? selected[0] : undefined
const parts = tour?.parts ?? []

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
    if (width >= 960 && selected.length) expect(measure.insideTop).toBeGreaterThanOrEqual(height - 1)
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
    const target = page.getByRole('region', { name: selected.length ? 'Selected work' : 'Projects', exact: true })
    await expect(target).toHaveAttribute('id', 'inside')
    await expect(target).toBeFocused()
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
    const preceding = selected.length ? page.getByRole('region', { name: 'Selected work' }) : page.getByRole('region', { name: 'Introduction' })
    const box = (await preceding.boundingBox())!
    expect(list.y).toBeGreaterThanOrEqual(box.y + box.height - 1)
  })
})

for (const javaScriptEnabled of [false, true]) {
  test.describe(`keyboard reading order (JavaScript ${javaScriptEnabled ? 'on' : 'off'})`, () => {
    test.use({ javaScriptEnabled })
    test('Tab follows the layout on both sides of the breakpoint', async ({ page }) => {
      await page.goto('/')
      for (const width of [959, 960]) {
        await page.setViewportSize({ width, height: 800 })
        const list = page.locator('[data-project-index]')
        const work = page.getByRole('region', { name: 'Selected work' })
        const listFirst = width >= 960 || !selected.length
        await page.getByRole('link', { name: 'See the work', exact: true }).focus()
        await page.keyboard.press('Tab')
        await expect((listFirst ? list : work).locator(':focus')).toHaveCount(1)
        if (!selected.length) continue
        const last = listFirst ? page.getByRole('link', { name: 'Browse the archive' }) : work.locator('a:visible, button:visible, summary:visible').last()
        await last.focus()
        await page.keyboard.press('Tab')
        await expect((listFirst ? work : list).locator(':focus')).toHaveCount(1)
      }
    })
  })
}

test('the selected sheets follow the profile selection; scope links open the cited project section', async ({ page }) => {
  await page.goto('/#inside')
  const featured = page.locator('[data-selected-work] figure h3 a')
  await expect(page.locator('[data-selected-work]')).toHaveCount(selected.length ? 1 : 0)
  await expect(page.locator('[data-selected-work]').getByRole('button')).toHaveCount(parts.length)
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

test.describe('the lead project tour', () => {
  test.skip(!tour, 'The lead Selected project has no parts.')
  const appButton = (page: Page, name: string, pressed?: boolean) => page.getByRole('button', { name, exact: true, pressed })
  const screenshot = (page: Page, part: (typeof parts)[number]) => page.locator(`[data-selected-work] img[src="${part.screenshot.src}"]`)
  const choose = async (page: Page, part: (typeof parts)[number], how: 'pointer' | 'keyboard') => {
    const button = appButton(page, part.name)
    if (how === 'pointer') await button.click()
    else {
      await button.focus()
      await page.keyboard.press('Space')
    }
    await expect(appButton(page, part.name, true)).toBeVisible()
  }

  test('opens on the first app: its screenshot and line show and it is marked chosen', async ({ page }) => {
    await page.goto('/')
    const [first, ...others] = parts
    await expect(appButton(page, first!.name, true)).toBeVisible()
    await expect(screenshot(page, first!)).toBeVisible()
    await expect(screenshot(page, first!)).toHaveAttribute('alt', first!.screenshot.alt)
    await expect(page.getByText(first!.line, { exact: true })).toBeVisible()
    for (const part of others) {
      await expect(appButton(page, part.name, false)).toBeVisible()
      await expect(screenshot(page, part)).toBeHidden()
      await expect(page.getByText(part.line, { exact: true })).toBeHidden()
    }
  })

  for (const how of ['pointer', 'keyboard'] as const) {
    test(`choosing an app by ${how} shows its screenshot as WebP with a PNG fallback and opens its line`, async ({ page }) => {
      await page.goto('/')
      for (const part of [...parts.slice(1), parts[0]!]) {
        await choose(page, part, how)
        await expect(screenshot(page, part)).toBeVisible()
        await expect(screenshot(page, part)).toHaveAttribute('alt', part.screenshot.alt)
        await expectProjectImage(screenshot(page, part), part.screenshot.src)
        await expect(page.getByText(part.line, { exact: true })).toBeVisible()
        for (const other of parts.filter(candidate => candidate !== part)) {
          await expect(appButton(page, other.name, false)).toBeVisible()
          await expect(screenshot(page, other)).toBeHidden()
        }
      }
    })
  }
})

test('every selected project outside the lead tour has a cover panel and its supplied caption', async ({ page }) => {
  const panels = selected.filter(entry => entry !== tour)
  test.skip(!panels.length, 'No supporting panels in this selection.')
  await page.goto('/')
  for (const entry of panels) {
    const figure = page.locator('[data-selected-work] figure').filter({ has: page.getByRole('link', { name: entry.title, exact: true }) })
    const cover = figure.locator(`img[src="${entry.cover.src}"]`)
    await expect(cover).toBeVisible()
    await expect(cover).toHaveAttribute('alt', entry.cover.alt)
    if (!entry.caption) continue
    const caption = figure.getByText(entry.caption, { exact: true })
    await expect(caption).toBeVisible()
    const coverBox = (await cover.boundingBox())!
    expect((await caption.boundingBox())!.y).toBeGreaterThanOrEqual(coverBox.y + coverBox.height)
  }
})

test.describe('below the selected work', () => {
  const lead = selected[0]
  const contactCard = (page: Page) => page.getByRole('region', { name: 'Email is the quickest way to reach me.', exact: true })

  test('the lead project’s contributions list its heading and rows, with a link to its write-up', async ({ page }) => {
    await page.goto('/')
    const link = page.getByRole('link', { name: 'Read the write-up', exact: true })
    if (!lead?.contributions) {
      await expect(link).toHaveCount(0)
      await expect(page.locator('main dl')).toHaveCount(0)
      return
    }
    const block = page.getByRole('region', { name: lead.contributions.heading, exact: true })
    await expect(block.getByRole('term')).toHaveText(lead.contributions.items.map(item => item.label))
    await expect(block.getByRole('definition')).toHaveText(lead.contributions.items.map(item => item.detail))
    await expect(block.getByRole('link', { name: 'Read the write-up', exact: true })).toHaveAttribute('href', lead.path)
  })

  test('the contact card holds the portrait, role, city, a large mail link, GitHub and LinkedIn', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const card = contactCard(page)
    await expect(card.getByText('GitHub and LinkedIn have the rest.', { exact: true })).toBeVisible()
    if (profile.portrait) await expect(card.getByRole('img', { name: profile.portrait.alt, exact: true })).toHaveAttribute('src', profile.portrait.src)
    else await expect(card.getByRole('img')).toHaveCount(0)
    await expect(card.getByRole('heading', { level: 3, name: profile.name, exact: true })).toBeVisible()
    await expect(card.getByText(`${profile.role}, ${profile.location}`, { exact: true })).toBeVisible()
    const email = card.getByRole('link', { name: profile.email, exact: true })
    await expect(email).toHaveAttribute('href', `mailto:${profile.email}`)
    expect(await email.evaluate(link => parseFloat(getComputedStyle(link).fontSize))).toBeGreaterThanOrEqual(24)
    await expect(card.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', profile.github)
    await expect(card.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', profile.linkedin)
  })

  for (const width of [320, 390, 768, 960, 1280]) {
    test(`the email stays on one line in the contact card at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const lines = await contactCard(page).getByRole('link', { name: profile.email, exact: true }).evaluate(link => {
        const range = document.createRange()
        range.selectNodeContents(link)
        return range.getClientRects().length
      })
      expect(lines).toBe(1)
    })
  }

  test('the About link lands on the contact card below the navigation', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Site navigation' })
    await nav.getByRole('link', { name: 'About', exact: true }).click()
    await expect(page).toHaveURL(/\/#profile$/)
    const navBox = (await nav.boundingBox())!
    await expect.poll(async () => (await contactCard(page).boundingBox())!.y).toBeGreaterThanOrEqual(navBox.y + navBox.height)
    await expect(contactCard(page)).toBeInViewport()
  })

  for (const [width, height] of [[390, 844], [1280, 800]] as const) {
    test(`the page runs from the selected work to the contributions, the contact card and the footer at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const tops = await page.evaluate(heading => {
        const top = (element: Element | null | undefined) => element!.getBoundingClientRect().top
        return {
          selected: document.querySelector('[data-selected-work]')?.getBoundingClientRect().top ?? null,
          contributions: heading ? top([...document.querySelectorAll('h2')].find(item => item.textContent === heading)) : null,
          card: top(document.getElementById('profile')),
          footer: top(document.querySelector('footer')),
        }
      }, lead?.contributions?.heading)
      const order = Object.values(tops).filter(top => top !== null)
      expect(order).toEqual([...order].sort((a, b) => a - b))
      const footer = page.getByRole('contentinfo')
      await expect(footer).toContainText(`${profile.name}, ${profile.location}`)
      await expect(footer).toContainText('Screens from my own projects')
    })
  }
})

for (const width of [320, 360, 480, 768, 959, 960, 1280, 1920]) {
  test(`nothing on the home page runs past the viewport edge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const stray = await page.evaluate(() => [...document.querySelectorAll('main *, footer *')]
      .filter(element => !element.closest('[aria-hidden="true"]'))
      .map(element => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && (rect.right > document.documentElement.clientWidth + 0.5 || rect.left < -0.5))
      .map(({ element }) => `${element.tagName.toLowerCase()} ${element.textContent?.slice(0, 40)}`))
    expect(stray).toEqual([])
  })
}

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
  test('is decorative and includes each cover, part and inline write-up image once', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('[data-wall]').evaluate(wall => wall.closest('[aria-hidden="true"]') !== null)).toBe(true)
    const images = page.locator('[data-wall] img')
    const shown = await images.evaluateAll(elements => elements.map(image => image.getAttribute('src')!))
    const expected = new Set(entries.flatMap(entry => [entry.cover.src, ...(entry.parts ?? []).map(part => part.screenshot.src)]))
    for (const [index, src] of shown.entries()) await expectProjectImage(images.nth(index), src)
    for (const entry of entries) {
      await page.goto(entry.path)
      for (const src of await page.locator('[data-project-body] img').evaluateAll(images => images.map(image => image.getAttribute('src')!))) expected.add(src)
    }
    expect(shown.sort()).toEqual([...expected].sort())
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
    await expect(page).toHaveURL(/\/projects$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Project archive')
    const links = await page.locator('[data-project-index] li h2 a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(links.sort()).toEqual(entries.map(entry => entry.path).sort())
  })
  test('the lead project lists every app and shows the first app’s screenshot', async ({ page }) => {
    test.skip(!tour, 'The lead Selected project has no parts.')
    await page.goto('/')
    await expect(page.locator(`[data-selected-work] img[src="${parts[0]!.screenshot.src}"]`)).toBeVisible()
    const work = page.getByRole('region', { name: 'Selected work' })
    await expect(work.getByRole('button')).toHaveCount(0)
    for (const [index, part] of parts.entries()) {
      await expect(work.getByText(part.name, { exact: true })).toBeVisible()
      await expect(work.getByText(part.line, { exact: true })).toBeVisible()
      if (index) await expect(work.locator(`img[src="${part.screenshot.src}"]`).first()).toBeHidden()
    }
  })
})
