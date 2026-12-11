import type { Collections } from '@nuxt/content'

export type Notebook = Collections['notebook']
export type ProjectRow = Pick<Collections['projects'], 'path' | 'title' | 'description' | 'scope'>
export type SelectedProject = ProjectRow & Pick<Collections['projects'], 'cover' | 'caption' | 'featureHeading'>
