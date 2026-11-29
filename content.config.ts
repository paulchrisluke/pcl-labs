import { defineCollection, defineContentConfig } from '@nuxt/content'
import { defineSitemapSchema } from '@nuxtjs/sitemap/content'
import { z } from 'zod'

// Front matter shared by blog posts and portfolio case studies.
const card = {
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  imageThumbnail: z.string().optional(),
  tags: z.array(z.string()).default([]),
  keywords: z.string().optional(),
}

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: 'blog/**/*.md',
      schema: z.object({
        ...card,
        date: z.string(),
        sitemap: defineSitemapSchema({ name: 'blog' }),
      }),
    }),
    portfolio: defineCollection({
      type: 'page',
      source: 'portfolio/**/*.md',
      schema: z.object({
        ...card,
        sitemap: defineSitemapSchema({ name: 'portfolio' }),
      }),
    }),
  },
})
