// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  files: ['**/*.vue'],
  rules: {
    'vue/block-order': ['warn', { order: ['template', 'script', 'style'] }],
    'vue/html-indent': ['error', 2],
    'vue/no-unused-refs': 'error',
  },
})
