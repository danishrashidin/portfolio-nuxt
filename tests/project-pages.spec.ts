import { expect, test, type Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'
import { publishedCount } from '../app/utils/publishedCount'
import { expectProjectImage } from './project-image'

const { projects: entries, profile } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'description' | 'cover' | 'caption' | 'scope' | 'liveUrl' | 'sourceUrl' | 'parts' | 'contributions'>[]
  profile: Pick<Collections['profile'], 'name'>
}

const appTour = (page: Page) => page.getByRole('region', { name: 'App tour', exact: true })

// Contrast of two CSS colours, resolved to sRGB by the browser itself (WCAG 2 relative luminance).
const contrastBetween = (page: Page, a: string, b: string) => page.evaluate(([first, second]) => {
  const luminance = (css: string) => {
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = css
    context.fillRect(0, 0, 1, 1)
    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map(channel => {
      const value = channel / 255
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const [light, dark] = [luminance(first!), luminance(second!)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}, [a, b] as const)

test('All projects counts one project in the singular', () => {
  expect(publishedCount(1)).toBe('1 published project.')
  expect(publishedCount(4)).toBe('4 published projects.')
})

test.describe('All projects', () => {
  test('introduces itself with the published count and without the retired notebook wording', async ({ page }) => {
    await page.goto('/projects')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All projects')
    await expect(page).toHaveTitle(`All projects — ${profile.name}`)
    await expect(page.getByText(entries.length === 1 ? '1 published project.' : `${entries.length} published projects.`, { exact: true })).toBeVisible()
    expect(await page.locator('body').innerText()).not.toMatch(/notebook/i)
  })

  test('lists every project at full width with its status and Scope figure', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/projects')
    const list = page.locator('[data-project-index]')
    await expect(list).toHaveCount(1)
    expect((await list.boundingBox())!.width).toBeGreaterThan(1100)
    for (const entry of entries) {
      const row = list.locator('li').filter({ has: page.getByRole('link', { name: entry.title, exact: true }) })
      const status = entry.liveUrl ? 'Live site' : entry.sourceUrl ? 'Open source' : null
      for (const word of ['Live site', 'Open source']) {
        if (word === status) await expect(row).toContainText(word)
        else await expect(row).not.toContainText(word)
      }
      if (entry.scope) {
        const summary = row.locator('summary')
        await expect(summary).toHaveText(`${entry.scope.value} ${entry.scope.unit ?? entry.scope.label}`)
        await summary.click()
        await expect(row.getByText(entry.scope.basis, { exact: false })).toBeVisible()
        await expect(row.getByRole('link', { name: `Read the ${entry.title} notes` })).toHaveAttribute('href', entry.path + entry.scope.sourceAnchor)
      }
    }
  })
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`All projects and every write-up fit a ${width}px screen without sideways scrolling or clipping`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/projects', ...entries.map(entry => entry.path)]) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const overflow = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        clipped: [...document.querySelectorAll('main *')]
          .filter(element => element.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map(element => element.tagName.toLowerCase()),
      }))
      expect(overflow, path).toEqual({ scroll: 0, clipped: [] })
    }
  })
}

test.describe('a write-up', () => {
  // The first opaque background behind an element: translucent glass shows the page through it.
  test.beforeEach(({ page }) => page.addInitScript(() => {
    (window as unknown as { surfaceOf: (element: Element) => string }).surfaceOf = element => {
      for (let node: Element | null = element; node; node = node.parentElement) {
        const colour = getComputedStyle(node).backgroundColor
        if (!/^rgba\(|\//.test(colour)) return colour
      }
      return 'rgb(255, 255, 255)'
    }
  }))

  test('shows its summary, supplied destinations and the cover as WebP with its PNG fallback and caption', async ({ page }) => {
    for (const entry of entries) {
      await page.goto(entry.path)
      await expect(page.getByText(entry.description, { exact: true })).toBeVisible()
      await expect(page.getByRole('link', { name: 'Visit project', exact: true })).toHaveCount(entry.liveUrl ? 1 : 0)
      await expect(page.getByRole('link', { name: 'View source', exact: true })).toHaveCount(entry.sourceUrl ? 1 : 0)
      const frame = page.locator('article figure').filter({ has: page.locator('img[data-project-cover]') })
      await expectProjectImage(frame.locator('img[data-project-cover]'), entry.cover.src)
      if (entry.caption) await expect(frame.locator('figcaption')).toHaveText(entry.caption)
    }
  })

  test('is light text on the dark page, with no notebook wording', async ({ page }) => {
    for (const entry of entries) {
      await page.goto(entry.path)
      const colours = await page.evaluate(() => {
        const { surfaceOf } = window as unknown as { surfaceOf: (element: Element) => string }
        const read = (element: Element) => ({ text: getComputedStyle(element).color, background: surfaceOf(element) })
        return [
          document.querySelector('article h1')!,
          document.querySelector('article header p')!,
          ...document.querySelectorAll('[data-project-body] :is(p, li, h2, h3, h4, a, strong)'),
        ].map(read)
      })
      for (const { text, background } of colours) {
        expect(await contrastBetween(page, text, background), `${entry.path}: ${text} on ${background}`).toBeGreaterThanOrEqual(4.5)
        expect(await contrastBetween(page, background, 'rgb(0, 0, 0)'), `${entry.path}: ${background} is the page`).toBeLessThan(2)
      }
      expect(await page.locator('body').innerText()).not.toMatch(/notebook/i)
    }
  })

  test('opens the Scope figure natively and marks the heading it cites, below the navigation', async ({ page }) => {
    const cited = entries.find(entry => entry.scope)!
    await page.goto(cited.path)
    const details = page.locator('article details')
    await details.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(details).toHaveJSProperty('open', true)
    await expect(details).toContainText(cited.scope!.basis)
    await details.getByRole('link').click()
    await expect(page).toHaveURL(new RegExp(`${cited.scope!.sourceAnchor}$`))
    const target = page.locator(':target')
    await expect(target).toBeVisible()
    const nav = (await page.getByRole('navigation', { name: 'Site navigation' }).boundingBox())!
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(nav.y + nav.height)
    const looks = await page.evaluate(() => {
      const look = (element: Element) => {
        const style = getComputedStyle(element)
        return [style.color, style.backgroundColor, style.borderLeftWidth, style.boxShadow, style.textDecorationLine].join(' ')
      }
      const targeted = document.querySelector('[data-project-body] :target')!
      const other = [...document.querySelectorAll('[data-project-body] h2')].find(heading => heading !== targeted)!
      return { targeted: look(targeted), other: look(other) }
    })
    expect(looks.targeted).not.toBe(looks.other)
  })

  test('keeps lists, links, headings and inline images meaningful at a 60 to 75ch measure', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    for (const entry of entries) {
      await page.goto(entry.path)
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const body = page.locator('[data-project-body]')
      for (const list of await body.locator('ul, ol').all()) await expect(list).not.toHaveCSS('list-style-type', 'none')
      for (const link of await body.locator('p a, li a').all()) await expect(link).toHaveCSS('text-decoration-line', 'underline')
      const sizes = await body.locator('h2, h3, h4').evaluateAll(headings => headings.map(heading => [Number(heading.tagName[1]), parseFloat(getComputedStyle(heading).fontSize)]))
      const text = await body.locator('p').first().evaluate(paragraph => parseFloat(getComputedStyle(paragraph).fontSize))
      const byLevel = (level: number) => Math.max(...sizes.filter(([heading]) => heading === level).map(([, size]) => size!))
      for (const [, size] of sizes) expect(size!).toBeGreaterThan(text)
      const levels = [2, 3, 4].filter(level => sizes.some(([heading]) => heading === level))
      for (const [index, level] of levels.slice(1).entries()) expect(byLevel(level)).toBeLessThanOrEqual(byLevel(levels[index]!))
      const column = (await body.boundingBox())!
      for (const image of await body.locator('img').all()) {
        await expect(image).toHaveAttribute('alt', /\S/)
        await expectProjectImage(image, (await image.getAttribute('src'))!)
        expect((await image.boundingBox())!.width).toBeLessThanOrEqual(column.width)
      }
      const measure = await body.locator('p').first().evaluate(paragraph => {
        const probe = document.createElement('span')
        probe.style.cssText = 'position:absolute;visibility:hidden;width:1ch'
        paragraph.append(probe)
        const ch = probe.getBoundingClientRect().width
        probe.remove()
        return paragraph.getBoundingClientRect().width / ch
      })
      expect(measure).toBeGreaterThanOrEqual(60)
      expect(measure).toBeLessThanOrEqual(75)
    }
  })

  test('gives every link and disclosure an immediate, visible focus ring', async ({ page }) => {
    for (const entry of entries) {
      await page.goto(entry.path)
      await page.locator('article details').evaluateAll(disclosures => disclosures.forEach(disclosure => { (disclosure as HTMLDetailsElement).open = true }))
      await page.keyboard.press('Tab')
      for (const control of await page.locator('main a[href], main summary').all()) {
        await control.focus()
        const ring = await control.evaluate(element => {
          const style = getComputedStyle(element)
          // The ring sits outside the control, so what it must stand out from is what is behind the control.
          const surface = (window as unknown as { surfaceOf: (element: Element) => string }).surfaceOf(element.parentElement!)
          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), colour: style.outlineColor, transition: style.transitionDuration, surface }
        })
        expect(ring.style).toBe('solid')
        expect(ring.width).toBeGreaterThanOrEqual(2)
        expect(ring.transition).toBe('0s')
        expect(await contrastBetween(page, ring.colour, ring.surface), `${entry.path}: a ${ring.colour} ring on ${ring.surface}`).toBeGreaterThanOrEqual(3)
      }
    }
  })
})

test('a write-up shows only its own app tour and contributions between the cover and the article text', async ({ page }) => {
  for (const entry of entries) {
    await page.goto(entry.path)
    const tour = appTour(page)
    const sections = []
    if (entry.parts?.length) {
      await expect(tour.getByRole('button')).toHaveText(entry.parts.map(part => part.name))
      sections.push(tour)
    } else {
      await expect(tour).toHaveCount(0)
    }
    for (const { contributions } of entries) {
      if (!contributions) continue
      const section = page.getByRole('region', { name: contributions.heading, exact: true })
      if (contributions === entry.contributions) {
        await expect(section.getByRole('term')).toHaveText(contributions.items.map(item => item.label))
        await expect(section.getByRole('definition')).toHaveText(contributions.items.map(item => item.detail))
        await expect(section.getByRole('link')).toHaveCount(0)
        sections.push(section)
      } else {
        await expect(section).toHaveCount(0)
      }
    }
    for (const section of sections) {
      const cover = (await page.locator('img[data-project-cover]').boundingBox())!
      const body = (await page.locator('[data-project-body]').boundingBox())!
      const box = (await section.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(cover.y + cover.height)
      expect(box.y + box.height).toBeLessThanOrEqual(body.y)
    }
  }
})

for (const { title, path, parts } of entries) {
  if (!parts?.length) continue

  test.describe(`the ${title} app tour`, () => {
    const appButton = (page: Page, name: string, pressed?: boolean) => appTour(page).getByRole('button', { name, exact: true, pressed })
    const screenshot = (page: Page, part: (typeof parts)[number]) => appTour(page).getByRole('img', { name: part.screenshot.alt, exact: true })
    const line = (page: Page, part: (typeof parts)[number]) => appTour(page).getByText(part.line, { exact: true })

    test('opens on the first app: its screenshot and description show and it is marked chosen', async ({ page }) => {
      await page.goto(path)
      const [first, ...others] = parts
      await expect(appButton(page, first!.name, true)).toBeVisible()
      await expectProjectImage(screenshot(page, first!), first!.screenshot.src)
      await expect(line(page, first!)).toBeVisible()
      for (const part of others) {
        await expect(appButton(page, part.name, false)).toBeVisible()
        await expect(screenshot(page, part)).toBeHidden()
        await expect(line(page, part)).toBeHidden()
      }
    })

    for (const how of ['pointer', 'keyboard'] as const) {
      test(`choosing an app by ${how} updates its description and screenshot without resizing the frame`, async ({ page }) => {
        await page.goto(path)
        const frame = appTour(page).getByRole('figure')
        await expect(frame).toBeVisible()
        const height = (await frame.boundingBox())!.height
        for (const part of [...parts.slice(1), parts[0]!]) {
          const button = appButton(page, part.name)
          if (how === 'pointer') await button.click()
          else {
            await button.focus()
            await page.keyboard.press('Space')
          }
          await expect(appButton(page, part.name, true)).toBeVisible()
          await expectProjectImage(screenshot(page, part), part.screenshot.src)
          await expect(line(page, part)).toBeVisible()
          expect((await frame.boundingBox())!.height).toBeCloseTo(height, 0)
          for (const other of parts.filter(candidate => candidate !== part)) {
            await expect(appButton(page, other.name, false)).toBeVisible()
            await expect(screenshot(page, other)).toBeHidden()
            await expect(line(page, other)).toBeHidden()
          }
        }
      })
    }

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false })
      test('lists every app and description and shows the first app’s screenshot', async ({ page }) => {
        await page.goto(path)
        await expect(appTour(page).getByRole('button')).toHaveCount(0)
        await expect(screenshot(page, parts[0]!)).toBeVisible()
        for (const [index, part] of parts.entries()) {
          await expect(appTour(page).getByText(part.name, { exact: true })).toBeVisible()
          await expect(line(page, part)).toBeVisible()
          if (index) await expect(screenshot(page, part)).toBeHidden()
        }
      })
    })
  })
}
