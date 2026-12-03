// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  files: ['**/*.vue'],
  rules: {
    'vue/html-indent': ['error', 2],
    'vue/no-unused-refs': 'error',
  },
})
