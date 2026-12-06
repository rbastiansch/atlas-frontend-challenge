import { createError } from 'h3'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CatalogListing from '~/components/catalog/CatalogListing.vue'
import { catalogEmployees } from './fixtures'

const meta = {
  title: 'Catálogo/Listagem',
  component: CatalogListing,
  tags: ['autodocs'],
  args: { search: '', sort: '', detailQuery: {} },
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
} satisfies Meta<typeof CatalogListing>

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
