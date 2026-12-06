import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EmployeeProfile from '~/components/employee/Profile.vue'
import { employee } from './fixtures'

const meta = {
  title: 'Perfil/Profissional',
  component: EmployeeProfile,
  tags: ['autodocs'],
  args: { employee },
} satisfies Meta<typeof EmployeeProfile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Visão geral e serviços' }
