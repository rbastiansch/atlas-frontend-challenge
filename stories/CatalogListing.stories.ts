import { createError } from 'h3'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CatalogPage from '~/pages/index.vue'
import { catalogEmployees } from './fixtures'

const meta = {
  title: 'Catálogo/Página',
  component: CatalogPage,
  tags: ['autodocs'],
  parameters: {
    nuxt: {
      endpoints: {
        '/api/employees': () => ({
          items: catalogEmployees,
          total: catalogEmployees.length,
          nextOffset: null,
        }),
      },
    },
  },
} satisfies Meta<typeof CatalogPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Primeiro lote' }

export const Error: Story = {
  name: 'API indisponível',
  parameters: {
    nuxt: {
      endpoints: {
        '/api/employees': () => {
          throw createError({ statusCode: 503, statusMessage: 'Service unavailable' })
        },
      },
    },
  },
}
