import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import GithubSlugger from 'github-slugger'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { toString } from 'mdast-util-to-string'
import { parse } from 'yaml'

function unique(seen, value, field) {
  if (seen.has(value)) throw new Error(`Duplicate ${field}: ${value}`)
  seen.add(value)
}

function checkMedia(root, src, owner) {
  if (typeof src !== 'string' || !/^\/(?!\/)/.test(src)) {
    throw new Error(`${owner}: expected a local, root-relative media URL, got ${src}`)
  }
  const pathname = decodeURIComponent(src.split(/[?#]/, 1)[0])
  if (pathname.includes('\\') || pathname.split('/').includes('..')) {
    throw new Error(`${owner}: invalid public media path ${src}`)
  }
  if (!statSync(join(root, 'public', pathname), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`${owner}: missing media ${src}`)
  }
}

function* descendants(node) {
  yield node
  if (node.children) for (const child of node.children) yield* descendants(child)
}

function checkMarkdown(root, project) {
  const tree = fromMarkdown(project.body)
  const definitions = new Map()
  const references = []
  const citation = project.scope?.sourceAnchor
  const slugger = project.scope ? new GithubSlugger() : null
  let cited = false
  for (const node of descendants(tree)) {
    if (node.type === 'image') checkMedia(root, node.url, project.path)
    else if (node.type === 'definition' && !definitions.has(node.identifier)) definitions.set(node.identifier, node.url)
    else if (node.type === 'imageReference') references.push(node.identifier)
    else if (node.type === 'heading' && slugger) {
      const title = toString(node, { includeImageAlt: false })
      // MDC's compiler keeps an explicit id, otherwise slugging each heading in document order.
      const explicit = title.match(/\s*\{#([\w-]+)\}$/)?.[1]
      const id = (explicit || slugger.slug(title)).replace(/-+/g, '-').replace(/^-|-$/g, '').replace(/^(\d)/, '_$1')
      if (`#${id}` === citation) cited = true
    }
  }
  for (const ref of references) checkMedia(root, definitions.get(ref), project.path)
  if (project.scope && !cited) throw new Error(`${project.path}: missing scope heading for anchor ${citation}`)
}

function readProject(root, file) {
  const slug = file.slice(0, -3)
  if (/^\d+$/.test(slug) || slug === 'index') throw new Error(`Reserved project filename: ${file}`)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Use a lowercase, hyphen-separated project slug: ${file}`)
  const path = `/projects/${slug}`
  const source = readFileSync(join(root, 'content', 'projects', file), 'utf8')
  const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source)
  if (!frontmatter) throw new Error(`${file}: missing YAML frontmatter`)
  const data = parse(frontmatter[1], { schema: 'core' })
  if (data?.path !== undefined && data.path !== path) throw new Error(`${file}: cannot override filename-derived path with ${data.path}`)
  if (!data?.title || !data.description || !Array.isArray(data.skills)) throw new Error(`${file}: expected title, description and ordered skills`)
  if (data.legacyId !== undefined && (!Number.isSafeInteger(data.legacyId) || data.legacyId < 1)) {
    throw new Error(`${file}: expected a positive integer legacyId`)
  }
  if (!data.cover?.alt || ![data.cover.width, data.cover.height].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error(`${file}: expected cover alt text and positive integer dimensions`)
  }
  checkMedia(root, data.cover.src, path)
  const project = { ...data, path, body: source.slice(frontmatter[0].length) }
  checkMarkdown(root, project)
  return project
}

/** The canonical Git inventory for prerendering, numeric redirects and the public-page audit. */
export function readCatalogue(root) {
  const content = join(root, 'content')
  const notebook = JSON.parse(readFileSync(join(content, 'notebook.json'), 'utf8'))
  const skills = JSON.parse(readFileSync(join(content, 'skills.json'), 'utf8'))
  const skillSlugs = new Set()
  for (const { slug, iconUrl } of skills.items) {
    unique(skillSlugs, slug, 'skill slug')
    if (iconUrl && !/^https?:\/\//i.test(iconUrl)) checkMedia(root, iconUrl, slug)
  }
  const projects = readdirSync(join(content, 'projects')).filter(file => file.endsWith('.md')).sort().map(file => readProject(root, file))
  const paths = new Set()
  const ids = new Set()
  for (const project of projects) {
    unique(paths, project.path, 'project path')
    if (project.legacyId !== undefined) unique(ids, project.legacyId, 'legacy ID')
    for (const skill of project.skills) {
      if (!skillSlugs.has(skill)) throw new Error(`${project.path}: unknown skill ${skill}`)
    }
  }
  if (!Array.isArray(notebook.selectedPaths)) throw new Error('notebook.json: expected selectedPaths to be a list')
  const selected = new Set()
  for (const path of notebook.selectedPaths) {
    unique(selected, path, 'selected project')
    if (!paths.has(path)) throw new Error(`Unknown selected project: ${path}`)
  }
  return { projects, notebook, skills }
}

if (import.meta.main) {
  const { projects, skills } = readCatalogue(process.cwd())
  console.log(`Validated ${projects.length} projects and ${skills.items.length} skills.`)
}
