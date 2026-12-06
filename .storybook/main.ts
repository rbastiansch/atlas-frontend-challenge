import { defineMain } from '@storybook-vue/nuxt/node'

// The standalone preset adds an optimizer entry for the optional Nuxt module.
const legacyLodashEntry = '@nuxtjs/storybook > @storybook-vue/nuxt > @storybook/vue3 > lodash/kebabCase'

export default defineMain({
  stories: ['../stories/*.stories.ts'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook-vue/nuxt',
  viteFinal(config) {
    const optimizeDeps = config.optimizeDeps
    if (optimizeDeps?.include) {
      optimizeDeps.include = optimizeDeps.include.filter(entry => entry !== legacyLodashEntry)
    }
    return config
  },
})
