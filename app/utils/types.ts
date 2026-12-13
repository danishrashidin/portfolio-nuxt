import type { Collections } from '@nuxt/content'

export type Profile = Collections['profile']
export type ProjectRow = Pick<Collections['projects'], 'path' | 'title' | 'description' | 'tagline' | 'scope' | 'liveUrl' | 'sourceUrl' | 'cover'>
export type SelectedProject = ProjectRow & Pick<Collections['projects'], 'caption'>
