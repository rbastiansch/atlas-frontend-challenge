// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  files: ['**/*.{ts,tsx,vue}'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'no-restricted-syntax': ['error', {
      selector: 'TSUnknownKeyword',
      message: 'Use the specific domain or library type and validate external data at the boundary.',
    }],
  },
}, {
  files: ['**/*.vue'],
  rules: {
    'vue/block-order': ['warn', { order: ['template', 'script', 'style'] }],
    'vue/html-indent': ['error', 2],
    'vue/no-unused-refs': 'error',
  },
})
