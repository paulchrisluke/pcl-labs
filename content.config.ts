import { defineCollection, defineContentConfig } from '@nuxt/content'
import { defineSitemapSchema } from '@nuxtjs/sitemap/content'
import { z } from 'zod'

// Where a story was also posted. The blog post is the canonical, long version;
// each spoke is a shorter version on another platform that links back here.
const spoke = z.object({
  platform: z.enum(['x', 'instagram', 'medium', 'linkedin', 'youtube', 'tiktok', 'twitch', 'other']),
  url: z.string().url(),
  postedAt: z.string().optional(),
  note: z.string().optional(),
})

// The story's long-form YouTube video. Optional: a post can be written first
// and get its video later, or be video-first with a short write-up + transcript.
const video = z.object({
  youtubeId: z.string(), // the part after watch?v=
  title: z.string().optional(), // defaults to the post title
  description: z.string().optional(), // defaults to the post description
  uploadDate: z.string(), // YYYY-MM-DD, when it went live on YouTube
  duration: z.string().optional(), // ISO 8601, e.g. PT14M32S
  thumbnail: z.string().optional(), // defaults to YouTube's maxresdefault.jpg
  chapters: z.array(z.object({
    time: z.string(), // "mm:ss" or "h:mm:ss"
    title: z.string(),
  })).default([]),
})

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: 'blog/**/*.md',
      schema: z.object({
        // title and description come built in with type: 'page'
        date: z.string(), // first published, YYYY-MM-DD
        updated: z.string().optional(), // last meaningful edit, YYYY-MM-DD
        draft: z.boolean().default(false), // drafts render only in `nuxt dev`
        author: z.string().default('Paul Chris Luke'),
        image: z.string().optional(), // cover image, also used for og:image
        imageAlt: z.string().optional(),
        imageThumbnail: z.string().optional(),
        tags: z.array(z.string()).default([]),
        keywords: z.string().optional(),
        // Only set when the canonical copy lives somewhere else (rare).
        // Leave empty and the post is its own canonical.
        canonical: z.string().url().optional(),
        video: video.optional(),
        spokes: z.array(spoke).default([]),
        sitemap: defineSitemapSchema({
          name: 'blog',
          filter: entry => !entry.draft,
          // Video sitemap entry for posts that embed their YouTube video.
          // Must be self-contained: the sitemap module copies it into the server bundle as source.
          onUrl(url, entry) {
            const v = entry.video
            if (!v?.youtubeId) return
            const m = v.duration?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/)
            const seconds = m ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : undefined
            url.videos = [{
              title: v.title || entry.title,
              description: v.description || entry.description,
              thumbnail_loc: v.thumbnail || `https://i.ytimg.com/vi/${v.youtubeId}/maxresdefault.jpg`,
              player_loc: `https://www.youtube.com/embed/${v.youtubeId}`,
              publication_date: v.uploadDate,
              duration: seconds,
            }]
          },
        }),
      }),
    }),
    portfolio: defineCollection({
      type: 'page',
      source: 'portfolio/**/*.md',
      schema: z.object({
        image: z.string().optional(),
        imageAlt: z.string().optional(),
        imageThumbnail: z.string().optional(),
        tags: z.array(z.string()).default([]),
        keywords: z.string().optional(),
        sitemap: defineSitemapSchema({ name: 'portfolio' }),
      }),
    }),
  },
})
