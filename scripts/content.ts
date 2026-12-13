import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import GithubSlugger from 'github-slugger'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { toString } from 'mdast-util-to-string'
import { parse } from 'yaml'

export interface Image { src: string; alt: string; width: number; height: number }
export type ProjectImages = Record<string, { width?: number; height?: number; webp?: string }>

export interface Project {
  path: string
  title: string
  description: string
  body: string
  cover: Image
  skills: string[]
  liveUrl?: string
  sourceUrl?: string
  featureHeading?: string
  caption?: string
  tagline?: string
  parts?: Array<{ name: string; line: string; screenshot: Image }>
  contributions?: { heading: string; items: Array<{ label: string; detail: string }> }
  scope?: { value: number; unit?: string; label: string; basis: string; sourceAnchor: string }
}

export interface Profile {
  name: string; role: string; location: string; startYear: number
  headline: string; intro: string; email: string; github: string; linkedin: string
  portrait?: Image
  selectedPaths: string[]
  strengths?: Array<{ title: string; detail: string; evidence: string[] }>
}

export interface Skills {
  items: Array<{ slug: string; name: string; iconUrl?: string; proficiency?: string; badgeColor?: string }>
}

type MarkdownNode = ReturnType<typeof fromMarkdown> | ReturnType<typeof fromMarkdown>['children'][number]

function unique<T>(seen: Set<T>, value: T, field: string) {
  if (seen.has(value)) throw new Error(`Duplicate ${field}: ${value}`)
  seen.add(value)
}

function checkMedia(root: string, src: unknown, owner: string) {
  if (typeof src !== 'string' || !/^\/(?!\/)/.test(src)) {
    throw new Error(`${owner}: expected a local, root-relative media URL, got ${src}`)
  }
  const pathname = decodeURIComponent(src.split(/[?#]/, 1)[0]!)
  if (pathname.includes('\\') || pathname.split('/').includes('..')) {
    throw new Error(`${owner}: invalid public media path ${src}`)
  }
  if (!statSync(join(root, 'public', pathname), { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`${owner}: missing media ${src}`)
  }
  return src
}

function checkImage(root: string, image: Partial<Image> | undefined, owner: string, what: string) {
  if (!image?.alt || ![image.width, image.height].every(n => Number.isSafeInteger(n) && n! > 0)) {
    throw new Error(`${owner}: expected ${what} alt text and positive integer dimensions`)
  }
  checkMedia(root, image.src, owner)
}

function* descendants(node: MarkdownNode): Generator<MarkdownNode> {
  yield node
  if ('children' in node) for (const child of node.children) yield* descendants(child)
}

function checkMarkdown(root: string, project: Project, inlineImages: Set<string>) {
  const tree = fromMarkdown(project.body)
  const definitions = new Map<string, string>()
  const references: string[] = []
  const citation = project.scope?.sourceAnchor
  const slugger = project.scope ? new GithubSlugger() : null
  let cited = false
  for (const node of descendants(tree)) {
    if (node.type === 'image') inlineImages.add(checkMedia(root, node.url, project.path))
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
  for (const ref of references) inlineImages.add(checkMedia(root, definitions.get(ref), project.path))
  if (project.scope && !cited) throw new Error(`${project.path}: missing scope heading for anchor ${citation}`)
}

function readProject(root: string, file: string, inlineImages: Set<string>): Project {
  const slug = file.slice(0, -3)
  if (/^\d+$/.test(slug) || slug === 'index') throw new Error(`Reserved project filename: ${file}`)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Use a lowercase, hyphen-separated project slug: ${file}`)
  const path = `/projects/${slug}`
  const source = readFileSync(join(root, 'content', 'projects', file), 'utf8')
  const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source)
  if (!frontmatter) throw new Error(`${file}: missing YAML frontmatter`)
  const data = parse(frontmatter[1]!, { schema: 'core' })
  if (data?.path !== undefined && data.path !== path) throw new Error(`${file}: cannot override filename-derived path with ${data.path}`)
  if (!data?.title || !data.description || !Array.isArray(data.skills)) throw new Error(`${file}: expected title, description and ordered skills`)
  checkImage(root, data.cover, path, 'cover')
  data.parts?.forEach((part: { screenshot?: Partial<Image> } | null, i: number) => checkImage(root, part?.screenshot, `${path} part ${i + 1}`, 'screenshot'))
  const project = { ...data, path, body: source.slice(frontmatter[0].length) }
  checkMarkdown(root, project, inlineImages)
  return project
}

/** Reads and validates every project, the profile and the skills; the build fails on a broken reference. */
export function readContent(root: string) {
  const content = join(root, 'content')
  const profile: Profile = JSON.parse(readFileSync(join(content, 'profile.json'), 'utf8'))
  if (profile.portrait !== undefined) checkImage(root, profile.portrait, 'profile.json', 'portrait')
  const skills: Skills = JSON.parse(readFileSync(join(content, 'skills.json'), 'utf8'))
  const skillSlugs = new Set<string>()
  for (const { slug, iconUrl } of skills.items) {
    unique(skillSlugs, slug, 'skill slug')
    if (iconUrl && !/^https?:\/\//i.test(iconUrl)) checkMedia(root, iconUrl, slug)
  }
  const inlineImages = new Set<string>()
  const projects = readdirSync(join(content, 'projects')).filter(file => file.endsWith('.md')).sort().map(file => readProject(root, file, inlineImages))
  for (const project of projects) {
    for (const skill of project.skills) {
      if (!skillSlugs.has(skill)) throw new Error(`${project.path}: unknown skill ${skill}`)
    }
  }
  if (!Array.isArray(profile.selectedPaths)) throw new Error('profile.json: expected selectedPaths to be a list')
  const paths = new Set(projects.map(project => project.path))
  const selected = new Set<string>()
  for (const path of profile.selectedPaths) {
    unique(selected, path, 'selected project')
    if (!paths.has(path)) throw new Error(`Unknown selected project: ${path}`)
  }
  for (const { title, evidence } of profile.strengths ?? []) {
    const owner = `Strength "${title}"`
    if (!Array.isArray(evidence) || !evidence.length) throw new Error(`${owner}: expected at least one evidence project`)
    const cited = new Set<string>()
    for (const path of evidence) {
      unique(cited, path, `evidence project in ${owner}`)
      if (!paths.has(path)) throw new Error(`${owner}: unknown evidence project ${path}`)
    }
  }
  // Keep the wall and picture sources in the build, not in a homepage query for article bodies.
  const projectImages: ProjectImages = {}
  for (const { cover, parts } of projects) {
    for (const { src, width, height } of [cover, ...(parts ?? []).map(part => part.screenshot)]) {
      projectImages[src] = { width, height }
    }
  }
  for (const src of inlineImages) projectImages[src] ??= {}
  for (const [src, image] of Object.entries(projectImages)) {
    const path = src.split(/[?#]/, 1)[0]!
    if (!/\.png$/i.test(path)) continue
    const sibling = path.slice(0, -4) + '.webp'
    if (statSync(join(root, 'public', decodeURIComponent(sibling)), { throwIfNoEntry: false })?.isFile()) {
      image.webp = sibling + src.slice(path.length)
    }
  }
  return { projects, profile, skills, projectImages }
}
