import svgLoader from 'vite-svg-loader'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',

  app: {
    head: {
      link: [
        { rel: 'alternate', type: 'application/rss+xml', title: 'Paul Chris Luke', href: '/blog/rss.xml' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      // Draft posts render on Vercel preview deployments (and in `nuxt dev`), never in production.
      showDrafts: process.env.VERCEL_ENV === 'preview',
    },
  },

  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  modules: [
    '@nuxt/content',
    'nuxt-gtag',
    '@nuxtjs/seo',
  ],

  gtag: {
    id: 'G-NWGNSTDNNX'
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
        highlight: { theme: 'github-dark' },
      },
    },
    renderer: { anchorLinks: false },
  },

  vite: {
    plugins: [
      svgLoader({
        /* options */
      })
    ],
    define: {
      // Suppress deprecation warnings
      'process.env.NODE_NO_WARNINGS': '1'
    }
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  site: {
    // Must match the address Vercel serves (apex redirects to www), so canonicals and the sitemap don't point at a redirect.
    url: 'https://www.paulchrisluke.com',
    name: 'PCL-Labs',
    description: 'Top Rated Plus on Upwork. With over 15 years experience, PCL-Labs provides best-in-class digital and print development, design, and marketing assets to grow your business end-to-end.',
    defaultLocale: 'en',
  },
  // PCL-Labs is the agency; Paul Chris Luke owns it and writes the posts.
  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'PCL-Labs',
      url: 'https://www.paulchrisluke.com',
      logo: 'https://www.paulchrisluke.com/pcl-labs-logo.svg',
      founder: { '@type': 'Person', name: 'Paul Chris Luke', url: 'https://www.paulchrisluke.com/about' },
    },
  },
  seo: {
    redirectToCanonicalSiteUrl: true
  },
  ssr: true,
  nitro: {
    prerender: {
      routes: [
        '/blog/rss.xml',
      ]
    }
  }
})