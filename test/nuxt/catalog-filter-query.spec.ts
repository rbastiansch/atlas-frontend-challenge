import { registerEndpoint, renderSuspended } from '@nuxt/test-utils/runtime'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, expect, it } from 'vitest'
import App from '~/app.vue'
import { employee } from '#project/stories/fixtures'

afterEach(cleanup)

it('applies valid price and sort changes to the query and clears all filters', async () => {
  const requests: URL[] = []
  const unregister = registerEndpoint('/api/employees', (event) => {
    requests.push(new URL(event.path, 'http://localhost'))
    return { items: [employee], total: 1, nextOffset: null }
  })

  try {
    await renderSuspended(App, { route: '/?q=eletricista&sort=price-asc&maxPrice=200' })
    expect(await screen.findByRole('heading', { name: employee.name })).toBeDefined()

    const form = screen.getByRole('search', { name: 'Buscar profissionais' })
    const min = within(form).getByRole('spinbutton', { name: 'Preço mínimo' })
    await fireEvent.update(min, '250')
    await fireEvent.blur(min)

    expect(await within(form).findByRole('alert')).toBeDefined()
    expect(requests).toHaveLength(1)

    await fireEvent.update(min, '80')
    await fireEvent.blur(min)
    await waitFor(() => expect(requests.at(-1)?.searchParams.get('minPrice')).toBe('80'))
    expect(requests.at(-1)?.searchParams.get('maxPrice')).toBe('200')

    await fireEvent.keyDown(within(form).getByRole('combobox', { name: 'Ordenar por' }), { key: 'ArrowDown' })
    await fireEvent.keyDown(await screen.findByRole('option', { name: 'Maior preço' }), { key: 'Enter' })
    await waitFor(() => expect(requests.at(-1)?.searchParams.get('sort')).toBe('price-desc'))

    await fireEvent.click(await screen.findByTestId('catalog-clear-filters'))
    await waitFor(() => expect(requests.at(-1)?.searchParams.toString()).toBe('offset=0'))
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull()
  }
  finally {
    unregister()
  }
})

it('keeps an invalid range from a direct URL editable without executing a catalog request', async () => {
  const requests: URL[] = []
  const unregister = registerEndpoint('/api/employees', (event) => {
    requests.push(new URL(event.path, 'http://localhost'))
    return { items: [employee], total: 1, nextOffset: null }
  })

  try {
    await renderSuspended(App, { route: '/?minPrice=250&maxPrice=200' })
    const form = screen.getByRole('search', { name: 'Buscar profissionais' })
    expect(await within(form).findByRole('alert')).toBeDefined()
    expect(screen.queryByText('Nenhum profissional encontrado')).toBeNull()
    expect(screen.queryByText('0 profissionais encontrados')).toBeNull()
    expect(requests).toHaveLength(0)

    const minPrice = within(form).getByRole('spinbutton', { name: 'Preço mínimo' })
    await fireEvent.update(minPrice, '100')
    await fireEvent.blur(minPrice)
    expect(await screen.findByRole('heading', { name: employee.name })).toBeDefined()
    expect(requests).toHaveLength(1)
    expect(requests[0]?.searchParams.get('minPrice')).toBe('100')
    expect(requests[0]?.searchParams.get('maxPrice')).toBe('200')
  }
  finally {
    unregister()
  }
})
