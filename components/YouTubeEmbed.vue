<template>
  <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
    <!-- Nothing from YouTube loads until the reader presses play. -->
    <iframe
      v-if="playing"
      :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&start=${start}`"
      :title="title"
      class="absolute inset-0 h-full w-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    />
    <button
      v-else
      type="button"
      class="group absolute inset-0 h-full w-full"
      :aria-label="`Play video: ${title}`"
      @click="play(0)"
    >
      <img :src="thumbnail" :alt="title" loading="lazy" class="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
      <span class="absolute inset-0 m-auto flex h-16 w-24 items-center justify-center rounded-2xl bg-red-600/90 transition group-hover:bg-red-600">
        <svg viewBox="0 0 24 24" class="h-8 w-8 fill-white" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, default: 'Video' },
  thumbnail: { type: String, default: '' },
})

const playing = ref(false)
const start = ref(0)
const thumbnail = computed(() => props.thumbnail || youtubeThumbnail(props.id))

function play(seconds = 0) {
  start.value = seconds
  playing.value = false
  nextTick(() => { playing.value = true })
}

defineExpose({ play })
</script>
