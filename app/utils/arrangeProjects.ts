/** Keep the Profile's selection order and the published order of the remaining projects. */
export function arrangeProjects<T extends { path: string }>(projects: T[], paths: readonly string[]) {
  if (!paths.length) return { selected: [], remaining: projects, total: projects.length }

  const byPath = new Map<string, T>()
  for (const project of projects) byPath.set(project.path, project)
  const selected = paths.map(path => {
    const project = byPath.get(path)
    if (!project) throw new Error(`Selected project not found: ${path}`)
    byPath.delete(path)
    return project
  })
  return { selected, remaining: [...byPath.values()], total: projects.length }
}
