import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { readCatalogue } from '../scripts/catalogue.mjs'

function fixture(t, { selectedPaths = [], skillItems = [{ slug: 'ink', name: 'Ink' }] } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'notebook-catalogue-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const projects = join(root, 'content', 'projects')
  mkdirSync(projects, { recursive: true })
  mkdirSync(join(root, 'public', 'media'), { recursive: true })
  writeFileSync(join(root, 'public', 'media', 'proof.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="2"/>')
  writeFileSync(join(root, 'content', 'skills.json'), JSON.stringify({ items: skillItems }))
  writeFileSync(join(root, 'content', 'notebook.json'), JSON.stringify({
    name: 'Editor', role: 'Engineer', location: 'City', startYear: 2020, headline: 'Notebook',
    intro: 'An introduction.', email: 'editor@example.org', github: 'https://github.com/editor',
    linkedin: 'https://www.linkedin.com/in/editor/', selectedPaths,
  }))
  function project(slug, { title = 'Field notes', id, skills = '[ink]', cover = '/media/proof.svg', body = 'A note on printmaking.', extra = '' } = {}) {
    writeFileSync(join(projects, `${slug}.md`), `---\ntitle: ${JSON.stringify(title)}\ndescription: >-\n  Work on the press.\n${id === undefined ? '' : `legacyId: ${id}\n`}cover:\n  src: ${cover}\n  alt: Proof sheet\n  width: 3\n  height: 2\nskills: ${skills}\n${extra}---\n\n${body}\n`)
  }
  project('alpha', { id: 1 })
  project('beta')
  return { root, projects, project }
}

test('an empty selection leaves every project in the archive', t => {
  const { root } = fixture(t)
  const { notebook, projects } = readCatalogue(root)
  assert.deepEqual(notebook.selectedPaths, [])
  assert.deepEqual(projects.map(p => p.path), ['/projects/alpha', '/projects/beta'])
})

test('editing a title keeps its selected URL and the editor’s selection order', t => {
  const { root, project } = fixture(t, { selectedPaths: ['/projects/beta', '/projects/alpha'] })
  project('alpha', { id: 1, title: 'Revised: second printing' })
  const { projects, notebook } = readCatalogue(root)
  assert.deepEqual(notebook.selectedPaths.map(path => projects.find(project => project.path === path)?.title),
    ['Field notes', 'Revised: second printing'])
})

for (const [name, selectedPaths, error] of [
  ['repeated project', ['/projects/beta', '/projects/beta'], /duplicate.*beta/i],
  ['unpublished project', ['/projects/missing'], /(?:unknown|missing|dangling).*missing/i],
]) {
  test(`rejects a selection containing this invalid reference: ${name}`, t => {
    const { root } = fixture(t, { selectedPaths })
    assert.throws(() => readCatalogue(root), error)
  })
}

test('two projects cannot own the same legacy redirect', t => {
  const { root, project } = fixture(t)
  project('beta', { id: 1 })
  assert.throws(() => readCatalogue(root), /duplicate.*legacy.*1/i)
})

test('a numeric canonical filename cannot occupy a legacy redirect', t => {
  const { root, projects } = fixture(t)
  renameSync(join(projects, 'beta.md'), join(projects, '15.md'))
  assert.throws(() => readCatalogue(root), /(?:reserved|numeric).*15/i)
})

test('rejects a project referencing a nonexistent skill', t => {
  const { root, project } = fixture(t)
  project('beta', { skills: '[watercolour]' })
  assert.throws(() => readCatalogue(root), /(?:unknown|missing).*watercolour/i)
})

test('reports a missing cover, even for an unselected project', t => {
  const { root, project } = fixture(t)
  project('beta', { cover: '/media/removed.png' })
  assert.throws(() => readCatalogue(root), /missing.*removed\.png/i)
})

for (const body of ['![Detail](/media/removed.png)', '![Detail][image]\n\n[image]: /media/removed.png']) {
  test(`reports a missing image referenced by ${body.split('\n')[0]}`, t => {
    const { root, project } = fixture(t)
    project('beta', { body })
    assert.throws(() => readCatalogue(root), /missing.*removed\.png/i)
  })
}

test('leaves image examples in fenced code alone', t => {
  const { root, project } = fixture(t)
  const example = '```md\n![Example](/media/example.png)\n```'
  project('beta', { body: example })
  assert.equal(readCatalogue(root).projects.find(p => p.path === '/projects/beta').body.trim(), example)
})

test('rejects a local skill icon removed from public media', t => {
  const { root } = fixture(t, { skillItems: [{ slug: 'ink', name: 'Ink', iconUrl: '/media/missing-ink.svg' }] })
  assert.throws(() => readCatalogue(root), /missing.*missing-ink\.svg/i)
})

test('frontmatter cannot give a second project the first project’s public path', t => {
  const { root, project } = fixture(t)
  project('beta', { extra: 'path: /projects/alpha\n' })
  assert.throws(() => readCatalogue(root), /(?:path|filename).*alpha/i)
})

test('a scope citation must link to an existing heading in the same article', t => {
  const { root, project } = fixture(t)
  const extra = 'scope: { value: 2, label: editions, basis: Two printings, sourceAnchor: "#editions" }\n'
  project('alpha', { body: '## Editions\n\nThere were two printings.', extra })
  assert.equal(readCatalogue(root).projects[0].scope.sourceAnchor, '#editions')
  project('alpha', { body: '## The first run\n\nThere were two printings.', extra })
  assert.throws(() => readCatalogue(root), /(?:anchor|heading).*#editions/i)
})
