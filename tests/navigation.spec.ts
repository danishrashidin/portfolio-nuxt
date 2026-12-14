import { expect, test, type Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'

const { projects: entries, profile } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title'>[]
  profile: Pick<Collections['profile'], 'name' | 'email' | 'role'>
}

const routes = [
  { name: 'home', path: '/', skip: 'Skip to the work', target: '#inside' },
  { name: 'All projects', path: '/projects', skip: 'Skip to the projects', target: '#main-content' },
  { name: 'write-up', path: entries[0]!.path, skip: 'Skip to the project', target: '#main-content' },
]

async function scrollByAndRender(page: Page, y: number) {
  await page.evaluate(async delta => {
    window.scrollBy(0, delta)
    const { promise, resolve } = Promise.withResolvers<number>()
    requestAnimationFrame(() => requestAnimationFrame(resolve))
    await promise
  }, y)
}

for (const route of routes) {
  const home = route.path === '/'
  const destinations = [
    ['Projects', '/projects'],
    ['About', home ? '#profile' : '/#profile'],
  ] as const
  const email = ['Email me', `mailto:${profile.email}`] as const

  for (const [width, height] of [[320, 568], [390, 844], [640, 800], [1280, 800]] as const) {
    test(`${route.name}: the navigation is one pill that fits at ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(route.path)
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      const nav = page.getByRole('navigation', { name: 'Site navigation' })
      await expect(nav).toHaveCount(1)
      const phone = width < 640
      const links = [
        ...(home ? [] : [[profile.name, '/']] as const),
        ...(phone ? [] : destinations),
        email,
      ]
      await expect(nav.getByRole('link')).toHaveText(links.map(([name]) => name), { useInnerText: true })
      for (const [name, href] of links) {
        await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
      }
      const menu = nav.getByRole('button', { name: 'Menu', exact: true })
      if (phone) await expect(menu).toBeVisible()
      else await expect(menu).toHaveCount(0)

      const box = (await nav.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      if (phone) {
        expect(box.x + box.width).toBe(width - 12)
        if (home) {
          expect(box.width).toBeLessThan(width - 24)
        } else {
          expect(box.x).toBe(12)
          expect(box.width).toBe(width - 24)
          expect((await nav.getByRole('link', { name: profile.name }).boundingBox())!.x).toBeGreaterThanOrEqual(box.x + 16)
        }
      } else {
        expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)

      const rows = await nav.getByRole('link').or(menu).evaluateAll(items => items.map(item => {
        const rect = item.getBoundingClientRect()
        return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
      }))
      for (const [index, item] of rows.entries()) {
        expect(item.top).toBeGreaterThanOrEqual(box.y)
        expect(item.bottom).toBeLessThanOrEqual(box.y + box.height)
        expect(item.left).toBeGreaterThanOrEqual(index ? rows[index - 1]!.right : box.x)
        expect(item.right).toBeLessThanOrEqual(box.x + box.width)
      }
      if (home) {
        const start = rows[0]!.left - box.x
        const end = box.x + box.width - rows.at(-1)!.right
        expect(Math.abs(start - end)).toBeLessThanOrEqual(1)
      }

      if (phone) {
        await menu.click()
        for (const [name, href] of destinations) {
          const link = nav.getByRole('link', { name, exact: true })
          await expect(link).toHaveText(name, { useInnerText: true })
          await expect(link).toHaveAttribute('href', href)
        }
      }
      const projects = nav.getByRole('link', { name: 'Projects', exact: true })
      if (route.path === '/projects') await expect(projects).toHaveAttribute('aria-current', 'page')
      else await expect(projects).not.toHaveAttribute('aria-current', 'page')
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

for (const width of [320, 1280]) {
  test(`the home name link follows the Introduction and returns to the top at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const nav = page.getByRole('navigation', { name: 'Site navigation' })
    const introduction = page.getByRole('region', { name: 'Introduction' })
    const introducedName = introduction.getByText(profile.name, { exact: true })
    const name = nav.getByRole('link', { name: profile.name, exact: true })
    const hiddenName = nav.getByRole('link', { name: profile.name, exact: true, includeHidden: true })
    await expect(introducedName).toBeInViewport()
    await expect(hiddenName).toHaveCount(1)
    await expect(hiddenName).toBeHidden()
    await expect(name).toHaveCount(0)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(nav.getByRole('link', { name: width < 640 ? 'Email me' : 'Projects', exact: true })).toBeFocused()

    const before = (await nav.boundingBox())!
    const email = nav.getByRole('link', { name: 'Email me', exact: true })
    const emailX = (await email.boundingBox())!.x
    if (width >= 640) {
      await introducedName.evaluate(async name => {
        await Promise.all(name.getAnimations().map(animation => animation.finished))
      })
      const text = (await introducedName.boundingBox())!
      await scrollByAndRender(page, text.y + text.height - 8)
      await expect(introducedName).toBeInViewport()
      await expect(name).toHaveCount(0)
    }
    await page.evaluate(() => window.scrollBy(0, window.innerHeight))
    await expect(introducedName).not.toBeInViewport()
    await expect(name).toBeVisible()
    if (width < 640) {
      const after = (await nav.boundingBox())!
      expect(after.x).toBe(12)
      expect(after.width).toBe(width - 24)
      expect(after.width).toBeGreaterThan(before.width)
      expect(after.x + after.width).toBe(before.x + before.width)
      expect(Math.abs((await email.boundingBox())!.x - emailX)).toBeLessThanOrEqual(1)
      expect((await name.boundingBox())!.x).toBeGreaterThanOrEqual(after.x + 16)
      const nameTextRight = await name.evaluate(link => {
        const range = document.createRange()
        range.selectNodeContents(link)
        return range.getBoundingClientRect().right
      })
      expect(nameTextRight).toBeLessThanOrEqual(emailX)
    } else {
      expect((await nav.boundingBox())!.width).toBeGreaterThan(before.width)
    }

    await name.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(introducedName).toBeInViewport()
    await expect(name).toHaveCount(0)
  })
}

test('the phone name is readable if reached by Tab as it starts to appear', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Site navigation' })
  const portrait = page.getByRole('region', { name: 'Introduction' }).getByRole('img')
  await portrait.evaluate(async image => {
    await document.fonts.ready
    await Promise.all(image.getAnimations().map(animation => animation.finished))
  })
  const bar = (await nav.boundingBox())!
  const image = (await portrait.boundingBox())!
  await scrollByAndRender(page, image.y - (bar.y + bar.height) + 4)

  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  const name = nav.getByRole('link', { name: profile.name, exact: true }).and(page.locator(':focus'))
  if (await name.count()) {
    const { linkWidth, textWidth, opacity } = await name.evaluate(link => {
      const range = document.createRange()
      range.selectNodeContents(link)
      let opacity = 1
      for (let element: Element | null = link; element; element = element.parentElement) {
        opacity *= Number(getComputedStyle(element).opacity)
      }
      return { linkWidth: link.getBoundingClientRect().width, textWidth: range.getBoundingClientRect().width, opacity }
    })
    expect(linkWidth).toBeGreaterThanOrEqual(textWidth - 1)
    expect(opacity).toBeGreaterThanOrEqual(0.8)
  } else {
    await expect(nav.getByRole('link', { name: 'Email me', exact: true })).toBeFocused()
  }
})

test('the home name is visible without scrolling under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const nav = page.getByRole('navigation', { name: 'Site navigation' })
  const name = nav.getByRole('link', { name: profile.name, exact: true })
  await expect(name).toBeVisible()
  const before = await nav.boundingBox()
  await page.evaluate(() => window.scrollBy(0, window.innerHeight))
  await expect(name).toBeVisible()
  expect(await nav.boundingBox()).toEqual(before)
})

test('the open phone Menu holds the page still', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Site navigation' })
  await page.evaluate(() => window.scrollTo(0, 400))
  await nav.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  await page.mouse.move(195, 600)
  await page.mouse.wheel(0, 600)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(400)

  await page.keyboard.press('Escape')
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toHaveCount(0)
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400)
})

test('the phone Menu exposes expansion and closes with Escape, outside clicks or About', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Site navigation' })
  const menu = nav.getByRole('button', { name: 'Menu', exact: true })
  const projects = nav.getByRole('link', { name: 'Projects', exact: true })
  const about = nav.getByRole('link', { name: 'About', exact: true })
  const cdp = await page.context().newCDPSession(page)
  const expanded = async () => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    return nodes.find(node => node.role?.value === 'button' && node.name?.value === 'Menu')
      ?.properties?.find(property => property.name === 'expanded')?.value.value
  }

  await expect.poll(expanded).toBe(false)
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect.poll(expanded).toBe(true)
  const panel = page.locator(`[id="${await menu.getAttribute('aria-controls')}"]`)
  await expect(panel).toBeVisible()
  await panel.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
  const barBox = (await nav.boundingBox())!
  const panelBox = (await panel.boundingBox())!
  expect(panelBox.x).toBe(barBox.x)
  expect(panelBox.width).toBe(barBox.width)
  expect(panelBox.y).toBeGreaterThan(barBox.y + barBox.height)
  await page.keyboard.press('Tab')
  await expect(projects).toBeFocused()
  await expect(projects).toHaveCSS('outline-style', 'solid')
  await expect(projects).toHaveCSS('outline-width', '2px')
  await page.keyboard.press('Escape')
  await expect(projects).toHaveCount(0)
  await expect.poll(expanded).toBe(false)
  await expect(menu).toBeFocused()

  await menu.click()
  await page.getByRole('heading', { level: 1 }).click()
  await expect(about).toHaveCount(0)

  await menu.click()
  await about.click()
  await expect(page).toHaveURL(/\/#profile$/)
  await expect(about).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Email is the quickest way to reach me.' })).toBeInViewport()
})

test('the phone Menu closes after Projects and on browser history navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Site navigation' })
  const menu = nav.getByRole('button', { name: 'Menu', exact: true })
  const projects = nav.getByRole('link', { name: 'Projects', exact: true })

  await menu.click()
  await projects.click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(projects).toHaveCount(0)

  await menu.click()
  await expect(projects).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(projects).toHaveCount(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } })

  test('the phone Menu opens and leads to All projects', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Site navigation' })
    const menu = nav.getByRole('button', { name: 'Menu', exact: true })
    const projects = nav.getByRole('link', { name: 'Projects', exact: true })
    await menu.click()
    await expect(projects).toBeVisible()
    await expect(nav.getByRole('link', { name: 'About', exact: true })).toBeVisible()
    await projects.click()
    await expect(page).toHaveURL(/\/projects$/)
    await expect(projects).toHaveCount(0)
  })
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`opening a write-up, All projects and About keeps navigation accessible (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    const entry = entries[0]!
    const nav = page.getByRole('navigation', { name: 'Site navigation' })
    const announcement = page.getByRole('status')
    const projects = nav.getByRole('link', { name: 'Projects', exact: true })

    const project = page.getByRole('heading', { name: entry.title, exact: true }).getByRole('link')
    await project.focus()
    await expect(project).toBeInViewport()
    await project.press('Enter')
    await expect(page).toHaveURL(url => url.pathname === entry.path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.title)
    await expect(announcement).toHaveText(`${entry.title} — ${profile.name}`)

    await page.goBack()
    await expect(page).toHaveURL(url => url.pathname === '/')
    await expect(project).toBeInViewport()
    await page.goForward()
    await expect(announcement).toHaveText(`${entry.title} — ${profile.name}`)

    await projects.press('Enter')
    await expect(page).toHaveURL(/\/projects$/)
    await expect(projects).toHaveAttribute('aria-current', 'page')
    await expect(projects).toBeFocused()
    await expect(announcement).toHaveText(`All projects — ${profile.name}`)

    await nav.getByRole('link', { name: 'About', exact: true }).press('Enter')
    await expect(page).toHaveURL(/\/#profile$/)
    await expect(page.getByRole('region', { name: 'Email is the quickest way to reach me.' })).toBeInViewport()
    await expect(projects).not.toHaveAttribute('aria-current', 'page')
    await expect(announcement).toHaveText(`${profile.name} — ${profile.role}`)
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
  const ring = await link.evaluate(el => {
    const style = getComputedStyle(el)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  await expect(link).toBeFocused()
  expect(ring.style).toBe('solid')
  expect(ring.width).toBeGreaterThanOrEqual(2)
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
