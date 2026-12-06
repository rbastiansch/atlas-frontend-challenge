import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CommonAvatar from '~/components/common/Avatar.vue'
import CommonCard from '~/components/common/Card.vue'
import CommonEmpty from '~/components/common/Empty.vue'
import CommonPrice from '~/components/common/Price.vue'
import CommonSkeleton from '~/components/common/Skeleton.vue'

import CommonFormFields from './CommonFormFields.vue'

const meta = { title: 'Comum/Estados da interface' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const FormFields: Story = {
  name: 'Campos de busca, preço e ordenação',
  render: () => ({ render: () => h(CommonFormFields) }),
}

export const Card: Story = {
  name: 'Card, avatar e preço',
  render: () => ({
    render: () => h(CommonCard, { class: 'max-w-sm' }, {
      default: () => h('div', { class: 'flex items-center gap-4' }, [
        h(CommonAvatar, { text: 'AA', size: 'lg', 'aria-hidden': 'true' }),
        h('div', { class: 'grid gap-2' }, [
          h('h2', { class: 'font-semibold' }, 'Adriana Almeida'),
          h(CommonPrice, { price: 100 }),
        ]),
      ]),
    }),
  }),
}

export const Empty: Story = {
  name: 'Sem resultados',
  render: () => ({
    render: () => h(CommonEmpty, {
      title: 'Nenhum profissional encontrado',
      description: 'Tente buscar por outro nome ou profissão.',
      variant: 'naked',
    }),
  }),
}

export const Loading: Story = {
  name: 'Carregamento',
  render: () => ({
    render: () => h('div', { class: 'grid max-w-sm gap-2' }, [
      h('p', { role: 'status' }, 'Carregando profissionais...'),
      h(CommonSkeleton, { class: 'h-8 w-40', 'aria-hidden': 'true' }),
      h(CommonSkeleton, { class: 'h-6 w-24', 'aria-hidden': 'true' }),
    ]),
  }),
}
