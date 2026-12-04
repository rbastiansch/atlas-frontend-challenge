// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/eslint'],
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
