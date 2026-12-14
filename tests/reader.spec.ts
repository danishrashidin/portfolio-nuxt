import { expect, test, type Locator, type Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'
import { expectProjectImage } from './project-image'

const { projects: entries, profile, skills } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'description' | 'tagline' | 'cover' | 'caption' | 'parts' | 'contributions' | 'skills' | 'scope' | 'liveUrl' | 'sourceUrl'>[]
  profile: Pick<Collections['profile'], 'name' | 'role' | 'location' | 'startYear' | 'headline' | 'intro' | 'email' | 'github' | 'linkedin' | 'portrait' | 'selectedPaths' | 'strengths'>
  skills: Pick<Collections['skills'], 'items'>
}

const selected = profile.selectedPaths.map(path => entries.find(entry => entry.path === path)!)
const remaining = entries.filter(entry => !profile.selectedPaths.includes(entry.path))
const technologyCount = new Set(entries.flatMap(entry => entry.skills)).size
const workingWithMe = (page: Page) => page.getByRole('region', { name: 'Working with me', exact: true })
const summaryFigures = (page: Page) => workingWithMe(page).getByRole('list', { name: 'Summary figures', exact: true })
const projectsFigure = (page: Page) => summaryFigures(page).getByRole('link', { name: `${entries.length} projects to explore`, exact: true })
const strengthItems = (page: Page) => workingWithMe(page).getByRole('list', { name: 'Strengths', exact: true }).getByRole('listitem')
const figureDate = new Date('2036-07-01T12:00:00Z')
const browserYears = figureDate.getUTCFullYear() - profile.startYear
const expectedFigures = (years: number) => [`${years}+ years`, String(entries.length), String(technologyCount)]
const visibleFigures = (page: Page) => summaryFigures(page).getByRole('listitem').locator('[aria-hidden="true"]')
const featuredProjects = (page: Page) => page.getByRole('region', { name: 'Featured projects', exact: true })
const moreWork = (page: Page) => page.getByRole('region', { name: 'More of my work', exact: true })
const contactCard = (page: Page) => page.getByRole('region', { name: 'Email is the quickest way to reach me.', exact: true })
const exploreAll = (page: Page) => page.getByRole('main').getByRole('link', { name: `Explore all ${entries.length} projects`, exact: true })

const featuredCard = (page: Page, title: string) => featuredProjects(page).getByRole('article')
  .filter({ has: page.getByRole('link', { name: title, exact: true }) })
const projectRow = (list: Locator, title: string) => list.getByRole('listitem')
  .filter({ has: list.page().getByRole('link', { name: title, exact: true }) })

for (const [width, height] of [[320, 568], [390, 844], [1280, 800]] as const) {
  test(`the introduction is the first screen at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const intro = page.getByRole('region', { name: 'Introduction' })
    await intro.evaluate(el => Promise.all(el.getAnimations({ subtree: true })
      .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
      .map(animation => animation.finished)))
    const action = intro.getByRole('link', { name: 'See the work', exact: true })
    const target = selected.length ? featuredProjects(page) : remaining.length ? moreWork(page) : page.locator('#inside')
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(scroll).toBe(0)
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(width >= 960 ? height - 1 : 0)
    const introBox = (await intro.boundingBox())!
    const workingBox = (await workingWithMe(page).boundingBox())!
    expect(workingBox.y - (introBox.y + introBox.height)).toBeCloseTo(64)
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(workingBox.y + workingBox.height)
    if (width >= 960) {
      for (const entry of entries) {
        for (const link of await page.getByRole('main').getByRole('link', { name: entry.title, exact: true }).all()) {
          expect((await link.boundingBox())!.y).toBeGreaterThanOrEqual(height)
        }
      }
    }
    const nav = (await page.getByRole('navigation', { name: 'Site navigation' }).boundingBox())!
    const headline = intro.getByRole('heading', { level: 1 })
    await expect(headline).toHaveText(profile.headline)
    await expect(headline).toHaveAccessibleName(profile.headline)
    const headlineBox = (await headline.boundingBox())!
    const name = intro.getByText(profile.name, { exact: true })
    await expect(name).toBeInViewport()
    if (profile.portrait) {
      const portrait = intro.getByRole('img', { name: profile.portrait.alt, exact: true })
      await expect(portrait).toBeInViewport()
      await expect(portrait).toHaveAttribute('src', profile.portrait.src)
      const portraitBox = (await portrait.boundingBox())!
      const nameBox = (await name.boundingBox())!
      expect(portraitBox.x + portraitBox.width).toBeLessThanOrEqual(nameBox.x)
      expect(nameBox.y).toBeGreaterThanOrEqual(portraitBox.y)
      expect(headlineBox.y - (portraitBox.y + portraitBox.height)).toBeCloseTo(24)
    }
    const copyBox = (await intro.getByText(profile.intro, { exact: true }).boundingBox())!
    const actionBox = (await action.boundingBox())!
    expect(copyBox.y - (headlineBox.y + headlineBox.height)).toBeCloseTo(24)
    expect(actionBox.y - (copyBox.y + copyBox.height)).toBeCloseTo(40)
    for (const box of [headlineBox, copyBox, actionBox]) {
      expect(box.y).toBeGreaterThanOrEqual(nav.y + nav.height)
      expect(box.y + box.height).toBeLessThanOrEqual(height)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    const email = intro.getByRole('link', { name: 'Email me', exact: true })
    await expect(email).toHaveAttribute('href', `mailto:${profile.email}`)
    expect((await email.boundingBox())!.y).toBeCloseTo(actionBox.y)
    await action.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/#inside$/)
    await expect(target).toBeFocused()
    await page.goto('/')
    await page.getByRole('link', { name: 'Skip to the work', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(target).toBeFocused()
  })
}

test('the Introduction stays still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const intro = page.getByRole('region', { name: 'Introduction' })
  await expect(intro.getByRole('heading', { level: 1, name: profile.headline, exact: true })).toBeVisible()
  expect(await intro.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
})

test('More of my work lists only unselected projects and links to the complete collection', async ({ page }) => {
  await page.goto('/')
  const more = moreWork(page)
  await expect(more).toHaveCount(remaining.length ? 1 : 0)
  await expect(more.getByRole('list')).toHaveCount(remaining.length ? 1 : 0)
  const rows = more.getByRole('listitem')
  await expect(rows).toHaveCount(remaining.length)
  const hrefs = await rows.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(hrefs.sort()).toEqual(remaining.map(entry => entry.path).sort())
  for (const entry of remaining) {
    const row = projectRow(more, entry.title)
    const cover = row.getByAltText('', { exact: true })
    await expect(cover).toBeVisible()
    await expectProjectImage(cover, entry.cover.src)
    await expect(row).toContainText(entry.tagline || entry.description)
    const status = entry.liveUrl ? 'Live site' : entry.sourceUrl ? 'Open source' : null
    for (const word of ['Live site', 'Open source']) {
      if (word === status) await expect(row).toContainText(word)
      else await expect(row).not.toContainText(word)
    }
    if (entry.scope) await expect(row).toContainText(`${entry.scope.value} ${entry.scope.unit || entry.scope.label}`)
  }
  if (!remaining.length) await expect(page.getByRole('heading', { name: 'More of my work', exact: true })).toHaveCount(0)
  await expect(exploreAll(page)).toHaveAttribute('href', '/projects')
})

for (const [name, path, projects] of [['More of my work', '/', remaining], ['All projects', '/projects', entries]] as const) {
  for (const target of ['tagline', 'status icon'] as const) {
    test(`clicking a row's ${target} in ${name} opens its write-up`, async ({ page }) => {
      const entry = target === 'tagline' ? projects[0] : projects.find(project => project.liveUrl || project.sourceUrl)
      if (!entry) return test.skip(true, `${name} has no project with a ${target}.`)
      await page.goto(path)
      const row = projectRow(path === '/' ? moreWork(page) : page.getByRole('main'), entry.title)
      const hit = target === 'tagline'
        ? row.getByText(entry.tagline || entry.description, { exact: true })
        : row.getByText(entry.liveUrl ? 'Live site' : 'Open source', { exact: true }).locator('[aria-hidden=true]')
      await hit.scrollIntoViewIfNeeded()
      // Click at the element's coordinates; the stretched title link should receive the click.
      await hit.click({ force: true })
      await expect(page).toHaveURL(entry.path)
    })
  }
}

test('a Projects list Scope note opens in place and links to its cited heading', async ({ page }) => {
  const entry = entries.find(project => project.scope)
  if (!entry?.scope) return test.skip(true, 'No project has a Scope figure.')
  await page.goto('/projects')
  const row = projectRow(page.getByRole('main'), entry.title)
  await row.locator('summary').click()
  const citation = row.getByRole('link', { name: `Read the ${entry.title} notes`, exact: true })
  await expect(citation).toBeVisible()
  await expect(page).toHaveURL('/projects')
  await citation.click()
  await expect(page).toHaveURL(entry.path + entry.scope.sourceAnchor)
  await expect(page.locator(':target')).toBeVisible()
})

for (const javaScriptEnabled of [false, true]) {
  test.describe(`keyboard reading order (JavaScript ${javaScriptEnabled ? 'on' : 'off'})`, () => {
    test.use({ javaScriptEnabled, reducedMotion: 'reduce' })
    test('Tab follows Summary figures, Strengths, projects and contact in visual order on phone and wide screens', async ({ page }) => {
      for (const width of [390, 959, 960, 1280]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto('/')
        const more = moreWork(page)
        const cards = selected.map(entry => featuredCard(page, entry.title))
        if (cards.length > 1) {
          const columns = width >= 960 ? 3 : 1
          const boxes = await Promise.all(cards.map(async card => (await card.boundingBox())!))
          const first = boxes[0]!
          const step = columns > 1 ? boxes[1]!.x - first.x : 0
          expect(first.width + (columns - 1) * step).toBeCloseTo((await featuredProjects(page).boundingBox())!.width, 0)
          for (const [i, box] of boxes.entries()) {
            expect(box.width).toBeCloseTo(first.width, 0)
            expect(box.x).toBeCloseTo(first.x + (i % columns) * step, 0)
            if (!i) continue
            const previous = boxes[i - 1]!
            if (i % columns) {
              expect(box.x).toBeGreaterThanOrEqual(previous.x + previous.width)
              expect(box.y).toBeCloseTo(previous.y, 0)
            } else {
              expect(box.y).toBeGreaterThanOrEqual(previous.y + previous.height)
            }
          }
        }
        const evidenceStops = profile.strengths?.flatMap(({ evidence }, index) => evidence.map(path =>
          strengthItems(page).nth(index).getByRole('link', { name: entries.find(entry => entry.path === path)!.title, exact: true }),
        )) ?? []
        const cardStops = selected.flatMap((entry, index) => {
          const card = cards[index]!
          return [
            card.getByRole('link', { name: entry.title, exact: true }),
            ...(entry.scope ? [card.locator('summary')] : []),
            card.getByRole('link', { name: 'Read the write-up', exact: true }),
          ]
        })
        const rowStops = []
        for (const row of await more.getByRole('listitem').all()) {
          rowStops.push(row.getByRole('link'))
          if (await row.locator('summary').count()) rowStops.push(row.locator('summary'))
        }
        await page.getByRole('link', { name: 'See the work', exact: true }).focus()
        for (const stop of [projectsFigure(page), ...evidenceStops, ...cardStops, ...rowStops, exploreAll(page), contactCard(page).getByRole('link', { name: profile.email, exact: true })]) {
          await page.keyboard.press('Tab')
          await expect(stop).toBeFocused()
        }
      }
    })
  })
}

test('Featured projects follow Profile order and describe the size of the selection', async ({ page }) => {
  await page.goto('/')
  const work = featuredProjects(page)
  await expect(work).toHaveCount(selected.length ? 1 : 0)
  const links = work.getByRole('link', { name: 'Read the write-up', exact: true })
  expect(await links.evaluateAll(anchors => anchors.map(link => link.getAttribute('href')))).toEqual(profile.selectedPaths)
  if (selected.length) {
    await expect(work.getByText(selected.length === 1 ? "The project I'd start with." : `${selected.length} projects I'd start with.`, { exact: true })).toBeVisible()
  }
})

test('clicking a Featured project cover opens its write-up', async ({ page }) => {
  test.skip(!selected.length, 'No Selected projects.')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const entry of selected) {
    await page.goto('/#inside')
    const cover = featuredCard(page, entry.title).getByRole('img', { name: entry.cover.alt, exact: true })
    await cover.scrollIntoViewIfNeeded()
    const { x, y, width, height } = (await cover.boundingBox())!
    await page.mouse.click(x + width / 2, y + height / 2)
    await expect(page).toHaveURL(entry.path)
  }
})

test('the Featured project Scope figures open their cited write-up headings', async ({ page }) => {
  const cited = selected.filter(entry => entry.scope)
  test.skip(!cited.length, 'No Selected project has a Scope figure.')
  for (const entry of cited) {
    await page.goto('/#inside')
    const scope = entry.scope!
    const details = featuredCard(page, entry.title).locator('details')
    const summary = details.locator('summary')
    await expect(summary).toHaveText(`${scope.value} ${scope.label}`)
    await summary.click()
    const source = details.getByRole('link', { name: `Read the ${entry.title} notes`, exact: true })
    await expect(source).toBeVisible()
    await expect(page).toHaveURL('/#inside')
    await summary.click()
    await expect(source).toBeHidden()
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(source).toBeVisible()
    await expect(source).toHaveAttribute('href', entry.path + scope.sourceAnchor)
    await expect(page).toHaveURL('/#inside')
    await source.click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.title)
    await expect(page.locator(':target')).toBeVisible()
  }
})

test('the homepage has no app tour controls or contributions', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'App tour', exact: true })).toHaveCount(0)
  for (const entry of entries) {
    for (const part of entry.parts ?? []) {
      await expect(page.getByRole('button', { name: part.name, exact: true })).toHaveCount(0)
    }
    if (entry.contributions) {
      await expect(page.getByRole('heading', { name: entry.contributions.heading, exact: true })).toHaveCount(0)
    }
  }
})

test('every Featured project has the same write-up actions, summary and cover treatment', async ({ page }) => {
  test.skip(!selected.length, 'No Selected projects.')
  await page.goto('/')
  for (const entry of selected) {
    const card = featuredCard(page, entry.title)
    await expect(card.getByRole('link', { name: entry.title, exact: true })).toHaveAttribute('href', entry.path)
    await expect(card.getByRole('link', { name: 'Read the write-up', exact: true })).toHaveAttribute('href', entry.path)
    await expect(card.getByText(entry.tagline || entry.description, { exact: true })).toBeVisible()
    const cover = card.getByRole('img', { name: entry.cover.alt, exact: true })
    await expect(card.locator('summary')).toHaveCount(entry.scope ? 1 : 0)
    await expect(cover).toBeVisible()
    await expect(cover).toHaveAttribute('src', entry.cover.src)
    if (!entry.caption) continue
    const caption = card.getByText(entry.caption, { exact: true })
    await expect(caption).toBeVisible()
    const coverBox = (await cover.boundingBox())!
    expect((await caption.boundingBox())!.y).toBeGreaterThanOrEqual(coverBox.y + coverBox.height)
  }
})

test.describe('the contact card and footer', () => {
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

  test('the contact card uses the full content width with 24px of inset on a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/')
    const card = contactCard(page)
    const email = card.getByRole('link', { name: profile.email, exact: true })
    const { x, width } = (await card.boundingBox())!
    const emailBox = (await email.boundingBox())!

    expect(emailBox.x - x).toBeCloseTo(24)
    expect(x + width - emailBox.x - emailBox.width).toBeCloseTo(24)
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
    test(`the introduction, project sections, contact and footer follow reading order at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const sections = [
        page.getByRole('region', { name: 'Introduction', exact: true }),
        workingWithMe(page),
        ...(selected.length ? [featuredProjects(page)] : []),
        remaining.length ? moreWork(page) : exploreAll(page),
        contactCard(page),
        page.getByRole('contentinfo'),
      ]
      let previousBottom = 0
      for (const section of sections) {
        const { y, height } = (await section.boundingBox())!
        expect(y).toBeGreaterThanOrEqual(previousBottom - 1)
        previousBottom = y + height
      }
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

test('each link in All projects opens its write-up, cover, technologies and supplied links', async ({ page }) => {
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
  test('is decorative and loops each cover, part and inline write-up image without new sources', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('[data-wall]').evaluate(wall => wall.closest('[aria-hidden="true"]') !== null)).toBe(true)
    const images = page.locator('[data-wall] img:not([data-wall-copy])')
    const currentSources = (elements: Element[]) => elements.map(image => (image as HTMLImageElement).currentSrc)
    const copies = await page.locator('[data-wall] img[data-wall-copy]').evaluateAll(currentSources)
    const sources = await images.evaluateAll(currentSources)
    expect(copies.length).toBeGreaterThan(0)
    expect(new Set(copies)).toEqual(new Set(sources))
    const shown = await images.evaluateAll(elements => elements.map(image => image.getAttribute('src')!))
    const expected = new Set(entries.flatMap(entry => [entry.cover.src, ...(entry.parts ?? []).map(part => part.screenshot.src)]))
    for (const [index, src] of shown.entries()) await expectProjectImage(images.nth(index), src)
    for (const entry of entries) {
      await page.goto(entry.path)
      for (const src of await page.locator('[data-project-body] img').evaluateAll(images => images.map(image => image.getAttribute('src')!))) expected.add(src)
    }
    expect(shown.sort()).toEqual([...expected].sort())
  })

  for (const [width, height] of [[390, 800], [959, 800], [1280, 800], [960, 1400]] as const) {
    test(`loops seamlessly in opposite directions at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto('/')
      const intro = (await page.getByRole('region', { name: 'Introduction' }).boundingBox())!
      const columns = page.locator('[data-wall] > div')
      await expect(columns).toHaveCount(3)
      const motion = await columns.evaluateAll((elements, intro) => elements.map(column => {
        const [animation] = column.getAnimations()
        const timing = animation?.effect?.getComputedTiming()
        if (!animation || typeof timing?.duration !== 'number') return null
        const { duration, iterations } = timing
        const screenshots = () => Array.from(column.querySelectorAll('img')).flatMap(image => {
          const { x, y, right, bottom } = image.getBoundingClientRect()
          return x < innerWidth && right > 0 && y < intro.y + intro.height && bottom > intro.y ? [{ src: image.src, x, y }] : []
        })
        animation.pause()
        animation.currentTime = duration / 4
        const start = column.getBoundingClientRect().y
        animation.currentTime = duration * 3 / 4
        const movement = column.getBoundingClientRect().y - start
        animation.currentTime = duration - 1
        const before = screenshots()
        const endBounds = column.getBoundingClientRect()
        animation.currentTime = duration
        const after = screenshots()
        const startBounds = column.getBoundingClientRect()
        const matches = (shot: (typeof before)[number], shots: typeof before) =>
          shots.some(other => shot.src === other.src && Math.abs(shot.x - other.x) < 1 && Math.abs(shot.y - other.y) < 1)
        return {
          duration,
          repeats: iterations === Infinity,
          movement,
          seamless: before.length > 0 && before.every(shot => matches(shot, after)) && after.every(shot => matches(shot, before)),
          top: Math.max(startBounds.top, endBounds.top),
          bottom: Math.min(startBounds.bottom, endBounds.bottom),
        }
      }), intro)
      for (const column of motion) {
        expect(column).not.toBeNull()
        expect(column!.duration).toBeGreaterThanOrEqual(85_000)
        expect(column!.duration).toBeLessThanOrEqual(95_000)
        expect(column!.repeats).toBe(true)
        expect(column!.seamless).toBe(true)
        if (width >= 960) {
          expect(column!.top).toBeLessThan(intro.y)
          expect(column!.bottom).toBeGreaterThan(intro.y + intro.height)
        }
      }
      expect(motion.map(column => Math.sign(column!.movement))).toEqual([-1, 1, -1])
    })
  }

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

test('Summary figures count once on entry without moving or changing their accessible text', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.clock.install({ time: figureDate })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const figures = summaryFigures(page)
  const items = figures.getByRole('listitem')
  const sizes = () => items.evaluateAll(elements => elements.map(el => {
    const { width, height } = el.getBoundingClientRect()
    return { width, height }
  }))
  await expect(figures).not.toBeInViewport()
  const displayed = visibleFigures(page)
  const finalValues = expectedFigures(browserYears)
  const zeroValues = ['0+ years', '0', '0']
  await expect(displayed).toHaveText(finalValues)
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  const accessibleValues = await figures.ariaSnapshot()
  expect(accessibleValues).toContain(`${browserYears}+ years building for the web, since ${profile.startYear}`)
  const finalSizes = await sizes()

  await figures.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(displayed).toHaveText(zeroValues)
  expect(await figures.ariaSnapshot()).toBe(accessibleValues)
  expect(await sizes()).toEqual(finalSizes)

  await page.clock.runFor(225)
  const countingValues = await displayed.allInnerTexts()
  expect(countingValues).not.toEqual(zeroValues)
  expect(countingValues).not.toEqual(finalValues)
  await page.clock.runFor(700)
  await expect(displayed).toHaveText(finalValues)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(figures).not.toBeInViewport()
  await figures.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(figures).toBeInViewport()
  await page.clock.runFor(225)
  await expect(displayed).toHaveText(finalValues)
})

test('Summary figures stay at their browser-corrected values with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: figureDate })
  await page.goto('/')
  const figures = summaryFigures(page)
  const displayed = visibleFigures(page)
  const finalValues = expectedFigures(browserYears)
  await expect(displayed).toHaveText(finalValues)
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await figures.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(figures).toBeInViewport()
  await page.clock.runFor(225)
  await expect(displayed).toHaveText(finalValues)
  await page.clock.runFor(700)
  await expect(displayed).toHaveText(finalValues)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the Introduction brings each headline word into focus without JavaScript', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const intro = page.getByRole('region', { name: 'Introduction' })
    const entrance = await intro.evaluate(el => el.getAnimations({ subtree: true }).flatMap(({ effect }) => {
      if (!(effect instanceof KeyframeEffect)) return []
      const { delay, endTime } = effect.getComputedTiming()
      const [from] = effect.getKeyframes()
      return [{ delay, endTime, from, text: effect.target?.textContent?.trim() }]
    }))
    const words = entrance.filter(({ from }) => typeof from?.filter === 'string' && from.filter.startsWith('blur('))
      .sort((a, b) => a.delay - b.delay)
    expect(words.map(({ text }) => text)).toEqual(profile.headline.trim().split(/\s+/))
    for (const [index, word] of words.entries()) {
      expect(word.from).toMatchObject({ opacity: '0' })
      expect(word.from?.translate).toBeTruthy()
      if (index) expect(word.delay).toBeGreaterThan(words[index - 1]!.delay)
    }
    const finish = Math.max(...entrance.map(({ endTime }) => endTime))
    expect(finish).toBeGreaterThanOrEqual(1000)
    expect(finish).toBeLessThanOrEqual(1150)
  })

  test('Summary figures serve the final visible and accessible values and link to All projects', async ({ page }) => {
    await page.goto('/')
    const years = new Date().getFullYear() - profile.startYear
    const displayed = visibleFigures(page)
    await expect(displayed).toHaveText(expectedFigures(years))
    for (const figure of await displayed.all()) await expect(figure).toBeVisible()
    await expect(summaryFigures(page)).toMatchAriaSnapshot(`
      - list "Summary figures":
        - listitem: ${years}+ years building for the web, since ${profile.startYear}
        - listitem:
          - link "${entries.length} projects to explore"
        - listitem: ${technologyCount} technologies used across them
    `)
    await projectsFigure(page).click()
    await expect(page).toHaveURL(/\/projects$/)
  })

  test('Working with me shows each Strength and opens its evidence write-ups', async ({ page }) => {
    await page.goto('/')
    const working = workingWithMe(page)
    if (!profile.strengths?.length) {
      await expect(summaryFigures(page)).toBeVisible()
      await expect(working.getByRole('list', { name: 'Strengths', exact: true })).toHaveCount(0)
      return
    }

    await expect(working.getByText('What I bring to a team, and the projects that show it.', { exact: true })).toBeVisible()
    const items = strengthItems(page)
    await expect(items).toHaveCount(profile.strengths.length)
    for (const [index, strength] of profile.strengths.entries()) {
      const group = items.nth(index)
      await expect(group.getByRole('heading', { name: strength.title, exact: true })).toBeVisible()
      await expect(group.getByText(strength.detail, { exact: true })).toBeVisible()
      await expect(group.getByText('Seen in', { exact: true })).toBeVisible()
      const links = group.getByRole('link')
      await expect(links).toHaveText(strength.evidence.map(path => entries.find(entry => entry.path === path)!.title))
      for (const [i, path] of strength.evidence.entries()) {
        await expect(links.nth(i)).toHaveAttribute('href', path)
      }
    }

    const path = profile.strengths[0]!.evidence[0]!
    await items.first().getByRole('link').first().click()
    await expect(page).toHaveURL(new URL(path, page.url()).href)
  })

  test('the introduction opens natively and All projects is reachable from More of my work', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(profile.intro, { exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'See the work', exact: true }).click()
    await expect(page).toHaveURL(/\/#inside$/)
    await exploreAll(page).click()
    await expect(page).toHaveURL(/\/projects$/)
    const links = await page.locator('[data-project-index] li h2 a').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')))
    expect(links.sort()).toEqual(entries.map(entry => entry.path).sort())
  })
})
