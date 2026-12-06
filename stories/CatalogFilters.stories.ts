import { h, reactive, watchEffect } from 'vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { fn } from 'storybook/test'
import CatalogFilters from '~/components/catalog/CatalogFilters.vue'
import { isValidCatalogPriceRange } from '#shared/catalog-price'
import type { CatalogSort } from '#shared/types/employee'

const emptyFilters = {
  search: '',
  sort: '' as CatalogSort,
  minPrice: undefined as number | undefined,
  maxPrice: undefined as number | undefined,
}

const meta = {
  title: 'Catálogo/Filtros',
  component: CatalogFilters,
  tags: ['autodocs'],
  args: { ...emptyFilters, isActive: false, isPriceRangeValid: true, onClear: fn() },
  argTypes: {
    isActive: { control: false },
    isPriceRangeValid: { control: false },
  },
  render: args => ({
    setup() {
      const filters = reactive({ ...emptyFilters })
      watchEffect(() => {
        Object.assign(filters, {
          search: args.search,
          sort: args.sort,
          minPrice: args.minPrice,
          maxPrice: args.maxPrice,
        })
      })
      return () => h(CatalogFilters, {
        ...filters,
        isActive: Boolean(filters.search.trim() || filters.sort)
          || filters.minPrice !== undefined || filters.maxPrice !== undefined,
        isPriceRangeValid: isValidCatalogPriceRange(filters.minPrice, filters.maxPrice),
        'onUpdate:search': search => { filters.search = search },
        'onUpdate:sort': sort => { filters.sort = sort },
        'onUpdate:minPrice': minPrice => { filters.minPrice = minPrice },
        'onUpdate:maxPrice': maxPrice => { filters.maxPrice = maxPrice },
        onClear() {
          Object.assign(filters, emptyFilters)
          args.onClear?.()
        },
      })
    },
  }),
} satisfies Meta<typeof CatalogFilters>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Sem filtros' }

export const Active: Story = {
  name: 'Filtros preenchidos',
  args: { search: 'eletricista', sort: 'price-asc', minPrice: 80, maxPrice: 200 },
}

export const InvalidPriceRange: Story = {
  name: 'Faixa de preço inválida',
  args: { minPrice: 200, maxPrice: 80 },
}
