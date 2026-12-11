export interface CatalogueProject {
  path: string
  title: string
  description: string
  body: string
  legacyId?: number
  cover: { src: string; alt: string; width: number; height: number }
  skills: string[]
  liveUrl?: string
  sourceUrl?: string
  featureHeading?: string
  caption?: string
  scope?: { value: number; label: string; basis: string; sourceAnchor: string }
}

export function readCatalogue(root: string): {
  projects: CatalogueProject[]
  notebook: {
    name: string; role: string; location: string; startYear: number
    headline: string; intro: string; email: string; github: string; linkedin: string
    selectedPaths: string[]
  }
  skills: { items: Array<{ slug: string; name: string; iconUrl?: string; proficiency?: string; badgeColor?: string }> }
}
