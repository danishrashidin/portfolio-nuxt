import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { readContent } from '../scripts/content.ts'

function fixture(t, { selectedPaths = [], skillItems = [{ slug: 'ink', name: 'Ink' }], profile = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'content-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const projects = join(root, 'content', 'projects')
  mkdirSync(projects, { recursive: true })
  mkdirSync(join(root, 'public', 'media'), { recursive: true })
  writeFileSync(join(root, 'public', 'media', 'proof.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="2"/>')
  writeFileSync(join(root, 'content', 'skills.json'), JSON.stringify({ items: skillItems }))
  writeFileSync(join(root, 'content', 'profile.json'), JSON.stringify({
    name: 'Editor', role: 'Engineer', location: 'City', startYear: 2020, headline: 'Notebook',
    intro: 'An introduction.', email: 'editor@example.org', github: 'https://github.com/editor',
    linkedin: 'https://www.linkedin.com/in/editor/', selectedPaths, ...profile,
  }))
  function project(slug, { title = 'Field notes', skills = '[ink]', cover = '/media/proof.svg', body = 'A note on printmaking.', extra = '' } = {}) {
    writeFileSync(join(projects, `${slug}.md`), `---\ntitle: ${JSON.stringify(title)}\ndescription: >-\n  Work on the press.\ncover:\n  src: ${cover}\n  alt: Proof sheet\n  width: 3\n  height: 2\nskills: ${skills}\n${extra}---\n\n${body}\n`)
  }
  project('alpha')
  project('beta')
  return { root, projects, project }
}

test('an empty selection is accepted without removing any published projects', t => {
  const { root } = fixture(t)
  const { profile, projects } = readContent(root)
  assert.deepEqual(profile.selectedPaths, [])
  assert.deepEqual(projects.map(p => p.path), ['/projects/alpha', '/projects/beta'])
})

test('editing a title keeps its selected URL and the editor’s selection order', t => {
  const { root, project } = fixture(t, { selectedPaths: ['/projects/beta', '/projects/alpha'] })
  project('alpha', { title: 'Revised: second printing' })
  const { projects, profile } = readContent(root)
  assert.deepEqual(profile.selectedPaths.map(path => projects.find(project => project.path === path)?.title),
    ['Field notes', 'Revised: second printing'])
})

for (const [name, selectedPaths, error] of [
  ['repeated project', ['/projects/beta', '/projects/beta'], /duplicate.*beta/i],
  ['unpublished project', ['/projects/missing'], /(?:unknown|missing|dangling).*missing/i],
]) {
  test(`rejects a selection containing this invalid reference: ${name}`, t => {
    const { root } = fixture(t, { selectedPaths })
    assert.throws(() => readContent(root), error)
  })
}

const strength = evidence => ({
  title: 'Makes printing repeatable',
  detail: 'Documents each step at the press.',
  evidence,
})

test('accepts Strengths citing published projects in the editor’s order', t => {
  const strengths = [
    strength(['/projects/beta', '/projects/alpha']),
    { title: 'Keeps the press running', detail: 'Maintains the equipment.', evidence: ['/projects/beta'] },
  ]
  const { root } = fixture(t, { profile: { strengths } })
  assert.deepEqual(readContent(root).profile.strengths, strengths)
})

for (const [name, strengths] of [['an empty', []], ['an omitted', undefined]]) {
  test(`accepts ${name} Strength list`, t => {
    const { root } = fixture(t, { profile: { strengths } })
    assert.deepEqual(readContent(root).profile.strengths, strengths)
  })
}

for (const [name, evidence, error] of [
  ['an unpublished project', ['/projects/missing'], /Strength "Makes printing repeatable".*unknown evidence project.*\/projects\/missing/i],
  ['a repeated project', ['/projects/beta', '/projects/beta'], /duplicate evidence project.*Strength "Makes printing repeatable".*\/projects\/beta/i],
  ['no projects', [], /Strength "Makes printing repeatable".*at least one evidence project/i],
]) {
  test(`rejects a Strength citing ${name}`, t => {
    const { root } = fixture(t, { profile: { strengths: [strength(evidence)] } })
    assert.throws(() => readContent(root), error)
  })
}

test('a numeric filename is reserved for legacy addresses', t => {
  const { root, projects } = fixture(t)
  renameSync(join(projects, 'beta.md'), join(projects, '15.md'))
  assert.throws(() => readContent(root), /(?:reserved|numeric).*15/i)
})

test('rejects a project referencing a nonexistent skill', t => {
  const { root, project } = fixture(t)
  project('beta', { skills: '[watercolour]' })
  assert.throws(() => readContent(root), /(?:unknown|missing).*watercolour/i)
})

test('reports a missing cover, even for an unselected project', t => {
  const { root, project } = fixture(t)
  project('beta', { cover: '/media/removed.png' })
  assert.throws(() => readContent(root), /missing.*removed\.png/i)
})

for (const body of ['![Detail](/media/removed.png)', '![Detail][image]\n\n[image]: /media/removed.png']) {
  test(`reports a missing image referenced by ${body.split('\n')[0]}`, t => {
    const { root, project } = fixture(t)
    project('beta', { body })
    assert.throws(() => readContent(root), /missing.*removed\.png/i)
  })
}

test('leaves image examples in fenced code alone', t => {
  const { root, project } = fixture(t)
  const example = '```md\n![Example](/media/example.png)\n```'
  project('beta', { body: example })
  assert.equal(readContent(root).projects.find(p => p.path === '/projects/beta').body.trim(), example)
})

test('rejects a local skill icon removed from public media', t => {
  const { root } = fixture(t, { skillItems: [{ slug: 'ink', name: 'Ink', iconUrl: '/media/missing-ink.svg' }] })
  assert.throws(() => readContent(root), /missing.*missing-ink\.svg/i)
})

test('frontmatter cannot give a second project the first project’s public path', t => {
  const { root, project } = fixture(t)
  project('beta', { extra: 'path: /projects/alpha\n' })
  assert.throws(() => readContent(root), /(?:path|filename).*alpha/i)
})

test('a scope citation must link to an existing heading in the same article', t => {
  const { root, project } = fixture(t)
  const extra = 'scope: { value: 2, label: editions, basis: Two printings, sourceAnchor: "#editions" }\n'
  project('alpha', { body: '## Editions\n\nThere were two printings.', extra })
  assert.equal(readContent(root).projects[0].scope.sourceAnchor, '#editions')
  project('alpha', { body: '## The first run\n\nThere were two printings.', extra })
  assert.throws(() => readContent(root), /(?:anchor|heading).*#editions/i)
})

const proof = { src: '/media/proof.svg', alt: 'Proof sheet', width: 3, height: 2 }
const parts = screenshot => `parts:\n  - name: Press\n    line: Where the plates are inked.\n    screenshot: ${JSON.stringify(screenshot)}\n`

test('a profile and projects without the redesign fields stay valid', t => {
  const { root } = fixture(t)
  const { profile, projects } = readContent(root)
  assert.equal(profile.portrait, undefined)
  assert.equal(projects.length, 2)
})

test('keeps a portrait, tagline, parts, contributions and scope unit an editor supplies', t => {
  const { root, project } = fixture(t, { profile: { portrait: proof } })
  project('alpha', {
    extra: `tagline: Printing, kept short\n${parts(proof)}contributions:\n  heading: What the press covered\n  items:\n    - { label: Inking, detail: Plates by hand }\n`
      + 'scope: { value: 2, label: editions, unit: editions, basis: Two printings, sourceAnchor: "#editions" }\n',
    body: '## Editions\n\nThere were two printings.',
  })
  const { profile, projects } = readContent(root)
  assert.deepEqual(profile.portrait, proof)
  const [alpha] = projects
  assert.equal(alpha.tagline, 'Printing, kept short')
  assert.deepEqual(alpha.parts[0].screenshot, proof)
  assert.deepEqual(alpha.contributions.items, [{ label: 'Inking', detail: 'Plates by hand' }])
  assert.equal(alpha.scope.unit, 'editions')
})

test('rejects a portrait whose file was removed from public media', t => {
  const { root } = fixture(t, { profile: { portrait: { ...proof, src: '/media/portrait-removed.webp' } } })
  assert.throws(() => readContent(root), /missing.*portrait-removed\.webp/i)
})

test('reports a part whose screenshot file is missing, even for an unselected project', t => {
  const { root, project } = fixture(t)
  project('beta', { extra: parts({ ...proof, src: '/media/part-removed.png' }) })
  assert.throws(() => readContent(root), /missing.*part-removed\.png/i)
})

for (const [name, image] of [['alt text', { ...proof, alt: '' }], ['a positive width', { ...proof, width: 0 }]]) {
  test(`a portrait or part screenshot needs ${name}`, t => {
    const portrait = fixture(t, { profile: { portrait: image } })
    assert.throws(() => readContent(portrait.root), /portrait.*(?:alt|dimensions)/i)
    const part = fixture(t)
    part.project('beta', { extra: parts(image) })
    assert.throws(() => readContent(part.root), /screenshot.*(?:alt|dimensions)/i)
  })
}
