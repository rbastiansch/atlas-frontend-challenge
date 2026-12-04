import { describe, expect, it } from 'vitest'
import { registerEndpoint, renderSuspended } from '@nuxt/test-utils/runtime'
import { screen } from '@testing-library/vue'
import App from '~/app.vue'
import type { Employee } from '#shared/types/employee'

function createEmployees(count: number): Employee[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `Profissional ${index + 1}`,
    profession: 'Eletricista',
    profile_img: '',
    price: 120,
    description: 'Atendimento profissional.',
    services: ['Instalação'],
  }))
}

describe('employee catalog routes', () => {
  it('shows the first batch of employees on the home page', async () => {
    const items = createEmployees(12)
    const unregister = registerEndpoint('/api/employees', () => ({
      items,
      total: 37,
      nextOffset: 12,
    }))

    try {
      await renderSuspended(App, { route: '/' })

      expect(screen.getByRole('link', { name: 'HireLocal' })).toBeDefined()
      expect(screen.getAllByRole('article')).toHaveLength(12)
      expect(screen.getByText('37 profissionais encontrados')).toBeDefined()
      expect(screen.getByRole('heading', { name: 'Profissional 1' })).toBeDefined()
      expect(screen.getByRole('heading', { name: 'Profissional 12' })).toBeDefined()
    }
    finally {
      unregister()
    }
  })

  it('opens an employee profile and keeps catalog query parameters in the return link', async () => {
    const [employee] = createEmployees(1)
    const unregister = registerEndpoint('/api/employees/501', () => ({
      ...employee,
      id: '501',
      name: 'Álvaro Lima Santos',
    }))

    try {
      await renderSuspended(App, { route: '/employee/501?q=eletricista&sort=price-desc&minPrice=100&maxPrice=180' })

      expect(screen.getByText('Álvaro Lima Santos')).toBeDefined()
      expect(screen.getByText('ÁL')).toBeDefined()
      expect(screen.getByRole('link', { name: /voltar para os resultados/i }).getAttribute('href'))
        .toBe('/?q=eletricista&sort=price-desc&minPrice=100&maxPrice=180')
    }
    finally {
      unregister()
    }
  })
})
