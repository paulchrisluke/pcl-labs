<template>
  <div class="bg-white">
    <div class="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
      <div class="md:flex md:items-center md:justify-between">
        <h2 class="text-2xl font-bold tracking-tight text-gray-900">Latest blog posts</h2>
        <nuxt-link
          v-show="showSeeAllLink"
          to="/blog"
          class="hidden text-sm font-medium text-indigo-600 hover:text-indigo-500 md:block"
        >
          See all
          <span aria-hidden="true"> &rarr;</span>
        </nuxt-link>
      </div>
      <div class="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4 md:gap-y-0 lg:gap-x-8">
        <nuxt-link :to="post.path" v-for="post in blogData" :key="post.id" class="group relative">
          <div class="mt-6 aspect-square rounded-md overflow-hidden bg-gray-200 group-hover:scale-105 transform transition duration-1000 group-hover:shadow-md group-hover:rotate-2 group-hover:ease-out">
            <img v-if="cardImage(post) && !failed[post.id]" :src="cardImage(post)" :alt="post.imageAlt || post.title" :data-card-image="post.id" class="object-cover object-center h-full w-full" @error="failed[post.id] = true" />
            <!-- No cover (or it failed to load): a placeholder in the site's colours, so the card lines up with the others -->
            <div v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-900">
              <img src="/pcl-labs-logo.svg" alt="" class="h-12 w-12 opacity-80" />
            </div>
          </div>
          <h3 class="mt-4 text-sm text-gray-700">
              <span class="absolute inset-0" />
              {{ post.title }}
          </h3>
          <p class="mt-1 text-sm text-gray-500">{{ post.tags?.[0] || '' }}</p>
          <p v-if="post.date" class="mt-1 text-xs text-gray-400">
            {{ new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) }}
          </p>
        </nuxt-link>
      </div>

      <div  v-show="showSeeAllLink" class="mt-8 text-sm md:hidden">
        <nuxt-link to="/blog" class="font-medium text-indigo-600 hover:text-indigo-500">
          See all
          <span aria-hidden="true"> &rarr;</span>
        </nuxt-link>
      </div>
    </div>
  </div>
</template>
  
<script setup>
const props = defineProps({
  blogData: {
    type: Array,
    default: () => []
  },
  limit: {
    type: Number,
    default: 100
  }
});

// Images that failed to load, by post id.
const failed = reactive({})

// An image can fail before the page hydrates, when @error isn't listening yet.
onMounted(() => {
  document.querySelectorAll('img[data-card-image]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) failed[img.dataset.cardImage] = true
  })
})

// Card image: the thumbnail, else the cover, else the post's YouTube thumbnail.
function cardImage(post) {
  return post.imageThumbnail || post.image || (post.video?.youtubeId && `https://i.ytimg.com/vi/${post.video.youtubeId}/hqdefault.jpg`) || ''
}

const showSeeAllLink = props.limit <= 10; //will only show see all if you limit the prop to 10 or less
</script>
