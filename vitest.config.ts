import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['app/**/*.{ts,vue}', 'shared/catalog-*.ts', 'shared/logger.ts'],
      exclude: ['app/data/**', '**/types/**'],
      reportsDirectory: 'coverage/app',
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        lines: 85,
        statements: 85,
        functions: 85,
        branches: 85,
      },
    },
    projects: [
      {
        test: {
          name: 'unit',
          include: ['test/unit/*.{test,spec}.ts'],
          environment: 'node',
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/*.{test,spec}.ts'],
          environment: 'nuxt',
          environmentOptions: {
            nuxtRuntimeConfig: { public: { posthogKey: '', posthogHost: '' } },
          },
          setupFiles: ['test/nuxt/support/storybook.setup.ts'],
        },
      }),
    ],
  },
})
