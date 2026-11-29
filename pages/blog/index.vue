<template>
  <ServiceGrid />
  <BlogList :blogData="blogData" />
</template>

<script setup>
const description = 'Stories from building every day: what shipped, what broke, and what I learned along the way. Plus guides on e-commerce, marketing and web development.'

useSeoMeta({
  title: 'Blog',
  description,
  ogTitle: 'Blog - Paul Chris Luke',
  ogDescription: description,
  ogImage: '/PCL-about-header.webp',
})

// Drafts are visible only in `nuxt dev`, never in a production build.
const showDrafts = import.meta.dev

const { data: blogData } = await useAsyncData('blog-all', () => {
  const query = queryCollection('blog').order('date', 'DESC')
  return showDrafts ? query.all() : query.where('draft', '=', false).all()
})
</script>
