import { defineCollection, defineContentConfig, property } from '@nuxt/content'
import { z } from 'zod/v4'

// A function, so each field owns its schema and Studio's media input metadata.
const image = () => z.object({
  src: property(z.string()).editor({ input: 'media' }),
  alt: z.string(), width: z.number().int().positive(), height: z.number().int().positive(),
})

export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        cover: image(),
        skills: z.array(z.string()),
        liveUrl: z.string().optional(),
        sourceUrl: z.string().optional(),
        featureHeading: z.string().optional(),
        caption: z.string().optional(),
        tagline: z.string().optional(),
        parts: z.array(z.object({ name: z.string(), line: z.string(), screenshot: image() })).optional(),
        contributions: z.object({
          heading: z.string(), items: z.array(z.object({ label: z.string(), detail: z.string() })),
        }).optional(),
        scope: z.object({
          value: z.number().int().positive(), unit: z.string().optional(), label: z.string(), basis: z.string(), sourceAnchor: z.string(),
        }).optional(),
      }),
    }),
    profile: defineCollection({
      type: 'data', source: 'profile.json',
      schema: z.object({
        name: z.string(), role: z.string(), location: z.string(), startYear: z.number().int(),
        headline: z.string(), intro: z.string(), email: z.string(), github: z.string(), linkedin: z.string(),
        portrait: image().optional(),
        selectedPaths: z.array(z.string()),
        strengths: z.array(z.object({
          title: z.string(), detail: z.string(), evidence: z.array(z.string()).min(1),
        })).optional(),
      }),
    }),
    skills: defineCollection({
      type: 'data', source: 'skills.json',
      schema: z.object({ items: z.array(z.object({
        slug: z.string(), name: z.string(), iconUrl: z.string().optional(),
        proficiency: z.string().optional(), badgeColor: z.string().optional(),
      })) }),
    }),
  },
})
