import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { toString } from 'mdast-util-to-string'

function localOrigin(input) {
  const url = new URL(input)
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('--origin must be a loopback HTTP(S) origin without credentials, path, query, or fragment.')
  }
  return url.origin
}

function normalize(text) {
  return text.normalize('NFKC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/gu, ' ').trim()
}

function markdownText(node) {
  if (node.type === 'break') return ' '
  if (!node.children) return toString(node, { includeHtml: false, includeImageAlt: false })
  let text = ''
  let afterImage = false
  for (const child of node.children) {
    const part = markdownText(child)
    // MDC attaches {width="…" height="…"} to an image; CommonMark sees text.
    text += afterImage && child.type === 'text' ? part.replace(/^\{[^{}\n]*\}/u, '') : part
    afterImage = child.type === 'image' || child.type === 'imageReference'
  }
  return text
}

// Match complete paragraphs and code blocks, not excerpts selected from a working page.
function bodyMatches(project, visibleText) {
  const text = normalize(visibleText)
  if (!text) return false
  let offset = 0
  let substantive = false
  const title = normalize(project.title)
  const description = normalize(project.description)
  function matches(node) {
    if (node.type === 'paragraph' || node.type === 'code') {
      const expected = normalize(markdownText(node))
      if (!expected) return true
      if (!title.includes(expected) && !description.includes(expected)) substantive = true
      const at = text.indexOf(expected, offset)
      if (at === -1) return false
      offset = at + expected.length
      return true
    }
    return !node.children || node.children.every(matches)
  }
  return matches(fromMarkdown(project.body)) && substantive
}

// Runs in Chromium's inspection context. Site scripts remain disabled throughout.
async function readArticle(expectedCover) {
  const visibility = { opacityProperty: true, visibilityProperty: true }
  function visible(el) {
    if (!el?.checkVisibility(visibility)) return false
    const { width, height } = el.getBoundingClientRect()
    return width > 0 && height > 0
  }
  function renderedText(root) {
    if (!visible(root)) return ''
    const chunks = []
    function visit(el) {
      const display = getComputedStyle(el).display
      if (display !== 'contents' && !el.checkVisibility(visibility)) return
      if (el.matches('script, style, template')) return
      const boundary = el.tagName === 'BR' || (display !== 'inline' && display !== 'contents')
      if (boundary) chunks.push(' ')
      for (const child of el.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) chunks.push(child.data)
        else if (child.nodeType === Node.ELEMENT_NODE) visit(child)
      }
      if (boundary) chunks.push(' ')
    }
    visit(root)
    return chunks.join('')
  }
  const article = document.querySelector('article')
  const h1 = article?.querySelector('h1')
  const body = article?.querySelector('[data-project-body]')
  const img = article?.querySelector('img[data-project-cover]')
  let cover = false
  if (visible(img) && img.currentSrc === expectedCover && new URL(expectedCover).origin === location.origin) {
    try {
      await img.decode()
      cover = img.naturalWidth > 0 && img.naturalHeight > 0
    } catch { /* A successful HTTP response need not contain a decodable image. */ }
  }
  return { title: renderedText(h1), body: renderedText(body), cover }
}

async function measurePage(browser, origin, project) {
  const url = new URL(project.path, origin).href
  const checks = { status: null, title: false, body: false, cover: false, independent: false }
  const reasons = []
  let context
  try {
    context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' })
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    let blocked = false
    // CDP pauses each redirect hop as well as the first request. Never fetch an
    // off-origin redirect merely to discover its final URL or HTTP status.
    cdp.on('Fetch.requestPaused', ({ requestId, request }) => {
      if (new URL(request.url).origin === origin) return cdp.send('Fetch.continueRequest', { requestId })
      blocked = true
      return cdp.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' })
    })
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'http://*' }, { urlPattern: 'https://*' }] })
    page.on('response', response => {
      const request = response.request()
      if (request.isNavigationRequest() && request.frame() === page.mainFrame() && !request.redirectedFrom() && response.url() === url) {
        checks.status = response.status()
      }
    })
    const response = await page.goto(url, { waitUntil: 'load', timeout: 15_000 })
    const direct = response && !response.request().redirectedFrom() && response.url() === url && page.url() === url
    if (checks.status !== 200 || !direct) reasons.push(`Expected a direct HTTP 200; got ${checks.status ?? 'no response'}.`)
    if (direct && checks.status === 200) {
      const content = await page.evaluate(readArticle, new URL(project.cover.src, origin).href)
      checks.title = normalize(content.title) === normalize(project.title)
      checks.body = bodyMatches(project, content.body)
      checks.cover = content.cover
      if (!checks.title) reasons.push('The article title was missing or different.')
      if (!checks.body) reasons.push('The complete Markdown write-up was not visible in the article.')
      if (!checks.cover) reasons.push('The expected local cover was missing, hidden or could not be decoded.')
    }
    checks.independent = !blocked
    if (blocked) reasons.push('The page requested a resource outside the Worker origin.')
  } catch (error) {
    // Preserve an attempted path even when navigation or inspection itself fails.
    reasons.push(`Could not read the project: ${error.message.split('\n')[0]}`)
  } finally {
    await context?.close()
  }
  return reasons.length ? { path: project.path, passed: false, checks, reason: reasons.join(' ') } : { path: project.path, passed: true, checks }
}

export async function measureProjects(browser, input, projects) {
  const origin = localOrigin(input)
  const results = []
  for (const project of projects) results.push(await measurePage(browser, origin, project))
  return results
}

export function compareOutcomes(actual, recorded) {
  // A recheck must not drift from the published inventory or measurements.
  // The run time and diagnostic wording are not outcomes.
  const outcomes = rows => rows.map(({ path, passed, checks }) => ({ path, passed, checks }))
  assert.deepEqual(outcomes(actual), outcomes(recorded))
}

async function main() {
  const { values } = parseArgs({ options: { origin: { type: 'string' }, check: { type: 'boolean' }, write: { type: 'boolean' } } })
  if (!values.origin || Boolean(values.check) === Boolean(values.write)) throw new Error('Usage: node scripts/audit-projects.mjs --origin <local-worker-origin> (--check | --write)')
  const origin = localOrigin(values.origin)
  const root = process.cwd()
  const file = join(root, 'content/audits/project-readability.json')
  const { readCatalogue } = await import('./catalogue.mjs')
  const { projects } = readCatalogue(root)
  if (!projects.length) throw new Error('No public project files to audit.')
  const browser = await chromium.launch()
  try {
    const testedAt = new Date().toISOString()
    const results = await measureProjects(browser, origin, projects)
    for (const row of results) console.log(`${row.passed ? 'PASS' : 'FAIL'} ${row.path}${row.reason ? `: ${row.reason}` : ''}`)
    const passed = results.filter(row => row.passed).length
    console.log(`${passed}/${results.length} project pages passed.`)
    if (values.write) {
      const report = {
        testedAt,
        environment: `Local production Cloudflare Worker served by Wrangler. Chromium ${browser.version()}, with JavaScript off, service workers blocked and no CMS credentials supplied to the browser.`,
        method: 'Each published Markdown file supplied one expected URL. A fresh browser session opened it directly and blocked requests outside the Worker origin. To pass, the URL had to return its own HTTP 200, show the file’s title and write-up in the initial HTML, and display its matching local cover image, decoded by the browser.',
        results,
      }
      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, `${JSON.stringify(report, null, 2)}\n`)
    } else {
      const recorded = JSON.parse(await readFile(file, 'utf8'))
      compareOutcomes(results, recorded.results)
      console.log(`Path outcomes match the report recorded ${recorded.testedAt}.`)
    }
    if (passed !== results.length) process.exitCode = 1
  } finally {
    await browser.close()
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
