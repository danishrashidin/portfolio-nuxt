export function projectTransitionName(path: string, part: 'cover' | 'title') {
  return `project-${part}-${path.slice('/projects/'.length)}`
}
