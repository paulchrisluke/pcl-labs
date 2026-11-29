<template>
    <ServiceGrid />
    <BlogList :blogData="blogData" />
</template>

<script setup>
useHead({
  title: 'Blog - PCL Labs',
  meta: [
    { name: 'description', content: 'Insights, tips, and strategies for digital marketing, e-commerce optimization, and web development. Expert advice from PCL Labs to help grow your business.' },
    { property: 'og:title', content: 'Blog - PCL Labs' },
    { property: 'og:description', content: 'Insights, tips, and strategies for digital marketing, e-commerce optimization, and web development. Expert advice from PCL Labs to help grow your business.' },
    { property: 'og:image', content: 'PCL-about-header.webp' },
    { name: 'keywords', content: 'digital marketing, e-commerce, web development, SEO, conversion optimization, Shopify, legal marketing, PCL-Labs, Paul Chris Luke' },
  ]
})

const { data: blogData } = await useAsyncData('blog-all', () =>
  queryCollection('blog').order('date', 'DESC').all()
)
</script>
