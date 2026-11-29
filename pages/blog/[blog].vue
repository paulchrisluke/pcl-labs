<template>
  <div class="bg-gray-900 px-6 pt-32 lg:px-8">
    <article v-if="blog" class="mx-auto max-w-7xl">
      <p v-if="blog.draft" class="mx-auto mb-6 max-w-2xl rounded-md bg-amber-400/10 px-4 py-2 text-center text-sm text-amber-300 ring-1 ring-amber-400/30">
        Draft: visible only in local dev and Vercel previews. Not in production, the sitemap or the RSS feed.
      </p>

      <!-- Tags -->
      <div v-if="blog.tags?.length" class="flex justify-center divide-dotted divide-x-2 space-x-2 flex-wrap">
        <span v-for="tag in blog.tags" :key="tag" class="text-base font-semibold leading-7 text-indigo-400 pl-2">
          {{ tag }}
        </span>
      </div>

      <!-- Title and Description -->
      <header class="text-center">
        <h1 class="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {{ blog.title }}
        </h1>
        <p class="mx-auto max-w-2xl mt-6 text-lg leading-8 text-gray-300">
          {{ blog.description }}
        </p>
        <p class="mx-auto max-w-2xl mt-4 text-sm leading-8 text-gray-400">
          <span>{{ blog.author }}</span>
          <span aria-hidden="true"> · </span>
          <time :datetime="blog.date">{{ formatDate(blog.date) }}</time>
          <template v-if="blog.updated">
            <span aria-hidden="true"> · </span>
            updated <time :datetime="blog.updated">{{ formatDate(blog.updated) }}</time>
          </template>
        </p>
      </header>

      <!-- The story's long-form video, when there is one; otherwise the cover image -->
      <div v-if="blog.video" class="mx-auto mt-16 max-w-4xl">
        <YouTubeEmbed ref="player" :id="blog.video.youtubeId" :title="blog.video.title || blog.title" :thumbnail="blog.video.thumbnail" />
        <p class="mt-3 text-center text-sm text-gray-400">
          <a :href="youtubeWatchUrl(blog.video.youtubeId)" rel="noopener" target="_blank" class="hover:text-gray-200">Watch on YouTube</a>
        </p>
        <nav v-if="blog.video.chapters?.length" aria-label="Video chapters" class="mx-auto mt-6 max-w-[65ch]">
          <h2 class="text-sm font-semibold uppercase tracking-wide text-gray-400">Chapters</h2>
          <ol class="mt-3 space-y-1">
            <li v-for="chapter in blog.video.chapters" :key="chapter.time">
              <a
                :href="youtubeWatchUrl(blog.video.youtubeId, timestampToSeconds(chapter.time))"
                class="group flex gap-3 text-sm text-gray-300 hover:text-white"
                @click.prevent="player?.play(timestampToSeconds(chapter.time))"
              >
                <span class="w-14 shrink-0 font-mono text-indigo-400">{{ chapter.time }}</span>
                <span>{{ chapter.title }}</span>
              </a>
            </li>
          </ol>
        </nav>
      </div>
      <div v-else-if="blog.image" class="relative overflow-hidden pt-16">
        <div class="mx-auto max-w-7xl px-6 lg:px-8">
          <img :src="blog.image" :alt="blog.imageAlt || blog.title" class="mb-[-12%] rounded-xl shadow-2xl ring-1 ring-white/10" width="2432" height="1442" />
          <div class="relative" aria-hidden="true">
            <div class="absolute -inset-x-20 bottom-0 bg-gradient-to-t from-gray-900 pt-[7%]" />
          </div>
        </div>
      </div>

      <ContentRenderer :value="blog" class="dark:prose-invert prose mx-auto mt-8" />

      <!-- Spokes: where this story also lives -->
      <aside v-if="blog.spokes?.length" class="mx-auto mt-12 max-w-[65ch] border-t border-white/10 pt-6">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-gray-400">Also on</h2>
        <ul class="mt-3 flex flex-wrap gap-3">
          <li v-for="spoke in blog.spokes" :key="spoke.url">
            <a :href="spoke.url" rel="noopener" target="_blank" class="inline-flex items-center rounded-full bg-white/5 px-3 py-1 text-sm text-gray-200 ring-1 ring-white/10 hover:bg-white/10">
              {{ platformLabel(spoke.platform) }}
            </a>
          </li>
        </ul>
      </aside>
    </article>
    <div class="mt-16 border-t border-white/10 pt-8 sm:mt-20 lg:mt-24"></div>
    <CtaFull />
  </div>
</template>

<script setup>
const route = useRoute()
const path = route.path

const { data: blog, error } = await useAsyncData(`blog-${path}`, () =>
  queryCollection('blog').path(path).first()
)

// A failed lookup is a server error, not a missing page.
if (error.value) {
  throw createError({ statusCode: 500, statusMessage: 'Could not load post', cause: error.value, fatal: true })
}

// Drafts render in `nuxt dev` and on Vercel preview deployments; in production they are a 404.
const showDrafts = import.meta.dev || useRuntimeConfig().public.showDrafts
if (!blog.value || (blog.value.draft && !showDrafts)) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const post = blog.value
const player = ref(null)

// Social preview image: the cover, else the video thumbnail.
const shareImage = post.image || (post.video && (post.video.thumbnail || youtubeThumbnail(post.video.youtubeId)))

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

const platformNames = { x: 'X', instagram: 'Instagram', medium: 'Medium', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok', twitch: 'Twitch', other: 'Elsewhere' }
function platformLabel(platform) {
  return platformNames[platform] || platform
}

useSeoMeta({
  title: post.title,
  description: post.description,
  ogType: 'article',
  ogTitle: post.title,
  ogDescription: post.description,
  ogImage: shareImage,
  ogImageAlt: post.imageAlt || post.title,
  twitterCard: 'summary_large_image',
  articlePublishedTime: post.date,
  articleModifiedTime: post.updated || post.date,
  articleAuthor: [post.author],
  articleTag: post.tags,
  keywords: post.keywords,
  robots: post.draft ? 'noindex, nofollow' : undefined,
})

// The site module emits a self-referencing canonical by default.
// Only override it when this copy is not the canonical one.
if (post.canonical) {
  useHead({ link: [{ rel: 'canonical', href: post.canonical }] })
}

useSchemaOrg([
  defineArticle({
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: shareImage,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    keywords: post.tags,
    author: { '@type': 'Person', name: post.author, url: 'https://www.paulchrisluke.com/about' },
  }),
  // Video posts also describe the video, so search can show it as a video result.
  ...(post.video
    ? [defineVideo({
        name: post.video.title || post.title,
        description: post.video.description || post.description,
        thumbnailUrl: post.video.thumbnail || youtubeThumbnail(post.video.youtubeId),
        uploadDate: post.video.uploadDate,
        duration: post.video.duration,
        embedUrl: `https://www.youtube.com/embed/${post.video.youtubeId}`,
        url: youtubeWatchUrl(post.video.youtubeId),
      })]
    : []),
])
</script>
