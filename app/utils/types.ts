import type { Collections } from '@nuxt/content'

export type Profile = Collections['profile']
export type ProjectRow = Pick<Collections['projects'], 'path' | 'title' | 'description' | 'tagline' | 'scope' | 'liveUrl' | 'sourceUrl'>
export type SelectedProject = ProjectRow & Pick<Collections['projects'], 'cover' | 'caption' | 'featureHeading' | 'parts' | 'contributions'>
