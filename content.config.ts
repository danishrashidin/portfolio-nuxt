import { defineCollection, defineContentConfig, property } from '@nuxt/content'
import { z } from 'zod/v4'

export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        cover: z.object({
          src: property(z.string()).editor({ input: 'media' }),
          alt: z.string(), width: z.number().int().positive(), height: z.number().int().positive(),
        }),
        skills: z.array(z.string()),
        liveUrl: z.string().optional(),
        sourceUrl: z.string().optional(),
        featureHeading: z.string().optional(),
        caption: z.string().optional(),
        scope: z.object({
          value: z.number().int().positive(), label: z.string(), basis: z.string(), sourceAnchor: z.string(),
        }).optional(),
      }),
    }),
    notebook: defineCollection({
      type: 'data', source: 'notebook.json',
      schema: z.object({
        name: z.string(), role: z.string(), location: z.string(), startYear: z.number().int(),
        headline: z.string(), intro: z.string(), email: z.string(), github: z.string(), linkedin: z.string(),
        selectedPaths: z.array(z.string()),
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
