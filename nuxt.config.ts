const imageHost = 'objectstorage.sa-saopaulo-1.oraclecloud.com'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/image', '@nuxt/ui', '@nuxt/eslint'],
  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
  },
  runtimeConfig: {
    public: {
      posthogKey: '',
      posthogHost: '',
    },
  },
  appConfig: {
    posthogEnvironment: process.env.VERCEL_ENV,
  },
  app: {
    head: {
      title: 'HireLocal',
      htmlAttrs: { lang: 'pt-BR' },
    },
  },
  image: {
    domains: [imageHost],
    screens: { avatar: 80, avatar2x: 160 },
  },
  hooks: {
    'nitro:config'(config) {
      const images = config.vercel?.config?.images
      if (!images) return

      images.domains = []
      images.remotePatterns = [{
        protocol: 'https',
        hostname: '^objectstorage\\.sa-saopaulo-1\\.oraclecloud\\.com$',
        port: '',
        pathname: '^/n/grybxo6bwnmn/b/bucket-lingoloop/o/ai-mocks/[0-9]{6}\\.jpg$',
        search: '',
      }]
    },
  },
  css: ['~/assets/css/main.css'],
  ui: { colorMode: false, fonts: false },
  vite: {
    plugins: [{
      name: 'hirelocal:devtools-host',
      apply: 'serve',
      config: () => ({ server: { host: process.env.NUXT_HOST } }),
    }],
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
