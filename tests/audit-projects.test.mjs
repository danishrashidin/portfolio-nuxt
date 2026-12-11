import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from '@playwright/test'
import { measureProjects } from '../scripts/audit-projects.mjs'

const title = 'Printer notebook'
const description = 'A short introduction to the printer.'
const body = 'We adjusted the **rollers** to stop the press from slipping.\n\n![Printer plate](/cover.svg){width="30" height="20"}\n\nThe [second impression](/notes) showed a much sharper outline.  \nNo ink leaked.'
const paragraphs = '<p>We adjusted the <strong>rollers</strong> to stop the press from slipping.</p><p><img src="/cover.svg" alt="Printer plate" width="30" height="20"></p><p>The <a href="/notes">second impression</a> showed a much sharper outline.<br>No ink leaked.</p>'
const cover = '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="20"><circle cx="15" cy="10" r="8"/></svg>'
const project = (slug, src = '/cover.svg') => ({ path: `/projects/${slug}`, title, description, body, cover: { src } })
const article = (text, image = '/cover.svg', extra = '') => `<!doctype html><article><h1>${title}</h1><p>${description}</p><div data-project-body>${text}</div><img data-project-cover src="${image}" alt="Printer impression">${extra}</article>`

async function serve(handler) {
  const server = createServer(handler)
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  return { server, origin: `http://127.0.0.1:${server.address().port}` }
}

let browser, fixture, retired
let retiredRequests = 0
before(async () => {
  browser = await chromium.launch()
  retired = await serve((_, res) => { retiredRequests++; res.end('retired') })
  fixture = await serve((req, res) => {
    switch (req.url) {
      case '/projects/reprint':
      case '/projects/readable': return res.end(article(paragraphs))
      case '/projects/shell': return res.end(article(`<p>${description}</p><script type="application/json">${JSON.stringify(paragraphs)}</script><script>document.querySelector('[data-project-body]').innerHTML = ${JSON.stringify(paragraphs)}</script>`))
      case '/projects/excerpt': return res.end(article('<p>We adjusted the rollers to stop the press from slipping.</p>'))
      case '/projects/hidden': return res.end(article(`<div hidden>${paragraphs}</div>`))
      case '/projects/transparent': return res.end(article(`<div style="opacity:0">${paragraphs}</div>`))
      case '/projects/bad-cover': return res.end(article(paragraphs, '/corrupt.svg'))
      case '/projects/other-cover': return res.end(article(paragraphs, '/other.svg'))
      case '/projects/redirect': res.writeHead(302, { location: '/projects/readable' }); return res.end()
      case '/projects/dependent': return res.end(article(paragraphs, '/cover.svg', '<img alt="Plate detail" src="/old-image">'))
      case '/old-image': res.writeHead(302, { location: `${retired.origin}/old-image` }); return res.end()
      case '/cover.svg':
      case '/other.svg': res.setHeader('content-type', 'image/svg+xml'); return res.end(cover)
      case '/corrupt.svg': res.setHeader('content-type', 'image/svg+xml'); return res.end('not an image')
      default: res.writeHead(404); return res.end('Not found')
    }
  })
})
after(async () => {
  await browser?.close()
  for (const site of [fixture, retired]) {
    if (site) await new Promise(resolve => site.server.close(resolve))
  }
})

test('reports every expected path, including a missing page, rather than crawling only successes', async () => {
  const results = await measureProjects(browser, fixture.origin, [project('readable'), project('missing')])
  assert.equal(results.length, 2)
  assert.equal(results.filter(row => row.passed).length, 1)
  assert.deepEqual(results[0], { path: '/projects/readable', passed: true, checks: { status: 200, title: true, body: true, cover: true, independent: true } })
  assert.equal(results[1].path, '/projects/missing')
  assert.equal(results[1].checks.status, 404)
  assert.match(results[1].reason, /404/)
})

test('requires the visible Markdown write-up, not metadata, inline scripts, an excerpt or hidden text', async () => {
  const projects = ['shell', 'excerpt', 'hidden', 'transparent'].map(slug => project(slug))
  projects.push({ ...project('shell'), body: 'introduction to the printer.' })
  const results = await measureProjects(browser, fixture.origin, projects)
  for (const row of results) {
    assert.equal(row.checks.status, 200)
    assert.equal(row.checks.title, true)
    assert.equal(row.checks.body, false, row.path)
    assert.equal(row.passed, false)
    assert.ok(row.reason)
  }
})

test('requires the specific cover file to decode, not just an image URL or successful status', async () => {
  const results = await measureProjects(browser, fixture.origin, [project('bad-cover', '/corrupt.svg'), project('other-cover')])
  for (const row of results) {
    assert.equal(row.checks.cover, false, row.path)
    assert.equal(row.checks.body, true)
    assert.equal(row.passed, false)
  }
})

test('records the canonical URL’s own status and blocks even redirected off-origin image requests', async () => {
  const [redirect, dependent] = await measureProjects(browser, fixture.origin, [project('redirect'), project('dependent')])
  assert.equal(redirect.checks.status, 302)
  assert.equal(redirect.passed, false)
  assert.equal(dependent.checks.independent, false)
  assert.equal(dependent.passed, false)
  assert.equal(retiredRequests, 0)
})

test('a final CLI check preserves the dated file and detects a changed inventory even when its fraction stays the same', async t => {
  // Run the real CLI only in a disposable catalogue, never in the app's content tree.
  const root = await mkdtemp(join(tmpdir(), 'notebook-audit-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const projects = join(root, 'content/projects')
  await mkdir(projects, { recursive: true })
  await mkdir(join(root, 'public'))
  await writeFile(join(root, 'public/cover.svg'), cover)
  await writeFile(join(root, 'content/notebook.json'), JSON.stringify({
    name: 'Printer', role: 'Editor', location: 'London', startYear: 2024, headline: 'Print notes',
    intro: 'Notes from the press.', email: 'printer@example.org', github: 'https://github.com/printer',
    linkedin: 'https://www.linkedin.com/in/printer/', selectedPaths: [],
  }))
  await writeFile(join(root, 'content/skills.json'), JSON.stringify({ items: [] }))
  await writeFile(join(projects, 'readable.md'), `---\ntitle: ${title}\ndescription: ${description}\nskills: []\ncover: {src: /cover.svg, alt: Printer, width: 30, height: 20}\n---\n\n${body}\n`)
  const cli = fileURLToPath(new URL('../scripts/audit-projects.mjs', import.meta.url))
  const run = mode => promisify(execFile)(process.execPath, [cli, '--origin', fixture.origin, mode], { cwd: root })
  await run('--write')
  const file = join(root, 'content/audits/project-readability.json')
  const record = await readFile(file, 'utf8')
  assert.deepEqual(JSON.parse(record).results.map(row => [row.path, row.passed]), [['/projects/readable', true]])
  await run('--check')
  assert.equal(await readFile(file, 'utf8'), record)
  await rename(join(projects, 'readable.md'), join(projects, 'reprint.md'))
  await assert.rejects(run('--check'), error => error.code === 1 && error.stdout.includes('PASS /projects/reprint'))
  assert.equal(await readFile(file, 'utf8'), record)
})
