import { expect, type Locator } from '@playwright/test'
import { existsSync } from 'node:fs'

// Check the resource the browser actually decoded, independently of the build's media inventory.
export async function expectProjectImage(image: Locator, original: string) {
  await expect(image).toHaveAttribute('src', original)
  const expected = new URL(original, 'https://example.org')
  const sibling = expected.pathname.replace(/\.png$/i, '.webp')
  if (sibling !== expected.pathname && existsSync(new URL(`../public${sibling}`, import.meta.url))) expected.pathname = sibling
  const chosen = await image.evaluate(async element => {
    const img = element as HTMLImageElement
    await img.decode()
    return img.currentSrc
  })
  const url = new URL(chosen)
  expect(url.pathname + url.search + url.hash).toBe(expected.pathname + expected.search + expected.hash)
}
