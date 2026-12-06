import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['test/server/*.{test,spec}.ts'],
    environment: 'node',
    env: {
      NUXT_PUBLIC_POSTHOG_KEY: '',
      NUXT_PUBLIC_POSTHOG_HOST: '',
    },
    testTimeout: 15_000,
  },
})
