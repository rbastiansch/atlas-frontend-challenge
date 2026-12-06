// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/image', '@nuxt/ui', '@nuxt/eslint'],
  app: {
    head: {
      title: 'HireLocal',
      htmlAttrs: { lang: 'pt-BR' },
    },
  },
  image: {
    domains: ['objectstorage.sa-saopaulo-1.oraclecloud.com'],
    screens: { avatar: 80, avatar2x: 160 },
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
