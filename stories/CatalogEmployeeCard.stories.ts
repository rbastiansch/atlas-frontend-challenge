import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { h } from 'vue'
import CatalogEmployeeCard from '~/components/catalog/CatalogEmployeeCard.vue'
import { employee } from './fixtures'

const meta = {
  title: 'Catálogo/Card do profissional',
  component: CatalogEmployeeCard,
  tags: ['autodocs'],
  decorators: [story => ({
    render: () => h('div', { class: 'max-w-sm' }, [h(story())]),
  })],
  args: {
    employee: { ...employee, profile_img: 'https://objectstorage.sa-saopaulo-1.oraclecloud.com/n/grybxo6bwnmn/b/bucket-lingoloop/o/ai-mocks/000001.jpg' },
    query: { q: 'eletricista', minPrice: '80', maxPrice: '200' },
    loading: 'eager',
  },
} satisfies Meta<typeof CatalogEmployeeCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Com foto' }

export const InitialsFallback: Story = {
  name: 'Com iniciais no avatar',
  args: { employee },
}
