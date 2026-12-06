import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { fn } from 'storybook/test'
import CommonButton from '~/components/common/Button.vue'

const meta = {
  title: 'Comum/Botão',
  component: CommonButton,
  tags: ['autodocs'],
  args: { label: 'Buscar profissionais', onClick: fn() },
} satisfies Meta<typeof CommonButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Ação principal' }

export const Loading: Story = {
  name: 'Em andamento',
  args: { label: 'Buscando profissionais', loading: true },
}

export const Disabled: Story = {
  name: 'Desabilitado',
  args: { disabled: true },
}
