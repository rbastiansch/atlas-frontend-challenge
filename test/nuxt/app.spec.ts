import { describe, expect, it } from 'vitest'
import { registerEndpoint, renderSuspended } from '@nuxt/test-utils/runtime'
import { fireEvent, screen, within } from '@testing-library/vue'
import App from '~/app.vue'
import type { Employee, EmployeePage } from '#shared/types/employee'

const profileImage = 'https://objectstorage.sa-saopaulo-1.oraclecloud.com/n/grybxo6bwnmn/b/bucket-lingoloop/o/ai-mocks/000001.jpg'

function createEmployees(count: number): Employee[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `Profissional ${index + 1}`,
    profession: 'Eletricista',
    profile_img: profileImage,
    price: 120,
    description: 'Atendimento profissional.',
    services: ['Instalação'],
  }))
}

describe('employee catalog routes', () => {
  it('shows the page and twelve skeletons before the first batch arrives', async () => {
    const items = createEmployees(12)
    const response = Promise.withResolvers<EmployeePage>()
    const firstPage = { items, total: 37, nextOffset: 12 }
    const unregister = registerEndpoint('/api/employees', () => response.promise)

    try {
      await renderSuspended(App, { route: '/' })

      expect(screen.getByRole('link', { name: 'HireLocal' })).toBeDefined()
      expect(screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' })).toBeDefined()
      const main = screen.getByRole('main')
      expect(screen.getByRole('link', { name: 'Ir para o conteúdo principal' }).getAttribute('href'))
        .toBe(`#${main.id}`)
      expect(screen.getByRole('list', { name: 'Profissionais' })).toBeDefined()
      const results = screen.getByRole('region', { name: 'Resultados da busca' })
      expect(within(results).getByRole('status').textContent).toContain('Carregando profissionais...')
      expect(within(main).queryAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(12)
      expect(screen.queryAllByRole('article')).toHaveLength(0)

      response.resolve(firstPage)
      expect(await screen.findByRole('heading', { name: 'Profissional 12' })).toBeDefined()
      expect(within(main).queryAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(0)
      expect(screen.getAllByRole('listitem')).toHaveLength(12)
      expect(screen.getAllByRole('article')).toHaveLength(12)
      expect(screen.getAllByAltText('').map(photo => photo.getAttribute('loading')))
        .toEqual(['eager', ...Array.from({ length: 11 }, () => 'lazy')])
      expect(screen.getByText('37 profissionais encontrados')).toBeDefined()
      expect(screen.getByRole('heading', { name: 'Profissional 1' })).toBeDefined()
      expect(screen.getByRole('heading', { name: 'Profissional 12' })).toBeDefined()
    }
    finally {
      response.resolve(firstPage)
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

      const summary = screen.getByRole('article', { name: 'Álvaro Lima Santos' })
      expect(within(summary).getByText('Eletricista')).toBeDefined()
      expect(within(summary).getByText(/^R\$\s120 por visita$/)).toBeDefined()
      expect(within(summary).queryByRole('link')).toBeNull()
      const photo = screen.getByAltText('')
      expect(photo.getAttribute('src')).toContain(profileImage)
      expect(photo.getAttribute('src')).toMatch(/^\/_ipx\//)
      expect(photo.getAttribute('loading')).toBe('eager')
      expect(photo.getAttribute('width')).toBe('80')
      expect(photo.getAttribute('height')).toBe('80')
      await fireEvent.error(photo)
      expect(screen.getByText('ÁL')).toBeDefined()
      expect(screen.getByRole('link', { name: /voltar para os resultados/i }).getAttribute('href'))
        .toBe('/?q=eletricista&sort=price-desc&minPrice=100&maxPrice=180')
    }
    finally {
      unregister()
    }
  })
})
