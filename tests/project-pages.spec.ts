import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import type { Collections } from '@nuxt/content'
import { readContent } from '../scripts/content'

const { projects: entries } = readContent(fileURLToPath(new URL('../', import.meta.url))) as {
  projects: Pick<Collections['projects'], 'path' | 'title' | 'scope' | 'liveUrl' | 'sourceUrl'>[]
}

test.describe('the Project archive', () => {
  test('introduces itself with the published count and without the retired notebook wording', async ({ page }) => {
    await page.goto('/projects')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Project archive')
    await expect(page.getByText(`${entries.length} published projects.`, { exact: true })).toBeVisible()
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
      if (entry.scope) await expect(row).toContainText(`${entry.scope.value} ${entry.scope.unit ?? ''}`.trim())
    }
  })
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`the archive and every write-up fit a ${width}px screen without sideways scrolling or clipping`, async ({ page }) => {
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
