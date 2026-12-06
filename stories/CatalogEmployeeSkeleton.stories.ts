import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { h } from 'vue'
import CatalogEmployeeSkeleton from '~/components/catalog/CatalogEmployeeSkeleton.vue'

const meta = {
  title: 'Catálogo/Skeleton do card',
  component: CatalogEmployeeSkeleton,
  tags: ['autodocs'],
  decorators: [story => ({
    render: () => h('div', { class: 'max-w-sm', 'aria-hidden': 'true' }, [h(story())]),
  })],
} satisfies Meta<typeof CatalogEmployeeSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Carregando profissional' }
