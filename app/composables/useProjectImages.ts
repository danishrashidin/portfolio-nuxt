import type { ProjectImages } from '../../scripts/content'

export function useProjectImages(): ProjectImages {
  return useAppConfig().projectImages
}
