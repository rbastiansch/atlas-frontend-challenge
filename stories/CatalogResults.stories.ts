import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { fn } from 'storybook/test'
import CatalogResults from '~/components/catalog/CatalogResults.vue'
import { catalogEmployees } from './fixtures'

const meta = {
  title: 'Catálogo/Resultados',
  component: CatalogResults,
  tags: ['autodocs'],
  args: {
    employees: catalogEmployees,
    total: catalogEmployees.length,
    isLoading: false,
    isLoadingNext: false,
    firstPageError: false,
    paginationError: false,
    detailQuery: {},
    onSentinelChange: fn(),
    onRetryFirstPage: fn(),
    onRetryNextPage: fn(),
  },
} satisfies Meta<typeof CatalogResults>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Com resultados' }

export const Loading: Story = {
  name: 'Carregamento inicial',
  args: { employees: [], total: null, isLoading: true },
}

export const LoadingNext: Story = {
  name: 'Carregando próxima página',
  args: { total: 24, isLoadingNext: true },
}

export const Empty: Story = {
  name: 'Sem resultados',
  args: { employees: [], total: 0 },
}

export const Error: Story = {
  name: 'Falha na busca',
  args: { employees: [], total: null, firstPageError: true },
}

export const PaginationError: Story = {
  name: 'Falha na paginação',
  args: { total: 24, paginationError: true },
}
