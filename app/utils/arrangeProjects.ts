/** Selection is a reading order, not a filter on the public index. */
export function arrangeProjects<T extends { path: string }>(archive: T[], paths: readonly string[]) {
  const byPath = new Map(archive.map(entry => [entry.path, entry]))
  const selected = paths.map(path => {
    const entry = byPath.get(path)
    if (!entry) throw new Error(`Selected project not found: ${path}`)
    return entry
  })
  return { archive, selected }
}
