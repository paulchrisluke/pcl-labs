<template>
  <!-- Collapsed by default, but the text is in the HTML, so search engines and screen readers get all of it. -->
  <details class="not-prose group mt-10 rounded-xl bg-white/5 ring-1 ring-white/10">
    <summary class="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-gray-200 hover:text-white">
      <span>Read the transcript</span>
      <svg viewBox="0 0 20 20" class="h-5 w-5 fill-current transition group-open:rotate-180" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
    </summary>
    <div class="prose prose-sm dark:prose-invert max-w-none px-5 pb-5">
      <slot />
    </div>
  </details>
</template>
