import svgLoader from 'vite-svg-loader'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',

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
  seo: {
    redirectToCanonicalSiteUrl: true
  },
  ssr: true,
  nitro: {
    prerender: {
      routes: [
        // Add proposal slugs here as needed
      ]
    }
  }
})