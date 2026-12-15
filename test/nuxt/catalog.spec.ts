import { expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/vue'
import { registerEndpoint, renderSuspended } from '@nuxt/test-utils/runtime'
import { clearNuxtData } from '#app'
import App from '~/app.vue'
import type { Employee, EmployeePage } from '#shared/types/employee'

function createEmployees(offset: number, count: number): Employee[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(offset + index + 1),
    name: `Profissional ${offset + index + 1}`,
    profession: 'Eletricista',
    profile_img: '',
    price: 120,
    description: 'Atendimento profissional.',
    services: ['Instalação'],
  }))
}

it('shows the empty state when the API returns no employees', async () => {
  clearNuxtData(key => key.startsWith('catalog-initial-page:'))
  const unregister = registerEndpoint('/api/employees', () => ({
    items: [],
    total: 0,
    nextOffset: null,
  }))

  try {
    await renderSuspended(App, { route: '/' })

    expect(await screen.findByText('0 profissionais encontrados')).toBeDefined()
    expect(screen.getByText('Nenhum profissional encontrado')).toBeDefined()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  }
  finally {
    unregister()
  }
})

it('keeps the first page after a failed next-page request and retries it', async () => {
  clearNuxtData(key => key.startsWith('catalog-initial-page:'))
  let requestCount = 0
  let triggerIntersection: (() => void) | undefined
  let observedTarget: Element | undefined
  const nextPage = Promise.withResolvers<undefined>()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: Pick<IntersectionObserverEntry, 'isIntersecting'>[]) => void) {
      triggerIntersection = () => callback([{ isIntersecting: true }])
    }

    observe(target: Element) {
      observedTarget = target
    }
    disconnect() {}
  })

  const unregister = registerEndpoint('/api/employees', async () => {
    requestCount += 1

    if (requestCount === 2) {
      await nextPage.promise
      throw createError({ statusCode: 500, statusMessage: 'Falha temporária' })
    }

    return {
      items: createEmployees(requestCount === 1 ? 0 : 12, 12),
      total: 24,
      nextOffset: requestCount === 1 ? 12 : null,
    }
  })

  try {
    await renderSuspended(App, { route: '/' })

    expect(await screen.findAllByRole('article')).toHaveLength(12)
    await waitFor(() => expect(observedTarget?.getAttribute('data-test-id')).toBe('catalog-sentinel'))
    triggerIntersection?.()

    const list = screen.getByRole('list', { name: 'Profissionais' })
    await waitFor(() => expect(within(list).queryAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(12))
    expect(within(list).getAllByRole('article')).toHaveLength(12)
    nextPage.resolve(undefined)

    await waitFor(() => expect(screen.getByRole('alert')).toBeDefined())
    expect(within(list).queryAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(0)
    expect(screen.getAllByRole('article')).toHaveLength(12)

    await fireEvent.click(screen.getByTestId('catalog-retry-pagination'))
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(24))
    expect(screen.queryByRole('alert')).toBeNull()
  }
  finally {
    nextPage.resolve(undefined)
    unregister()
    vi.unstubAllGlobals()
  }
})

it('debounces text search and replaces previous results with skeletons during loading', async () => {
  clearNuxtData(key => key.startsWith('catalog-initial-page:'))
  let requestCount = 0
  const requests: URL[] = []
  let failPlumberSearch = true
  let resolveSearch: ((result: EmployeePage) => void) | undefined
  const searchResponse = new Promise<EmployeePage>((resolve) => {
    resolveSearch = resolve
  })
  const unregister = registerEndpoint('/api/employees', (event) => {
    requestCount += 1
    requests.push(new URL(event.path, 'http://localhost'))

    if (requestCount === 1) {
      return {
        items: createEmployees(0, 1),
        total: 1,
        nextOffset: null,
      }
    }

    if (requests.at(-1)?.searchParams.get('q') !== 'encanador') return searchResponse
    if (failPlumberSearch) throw createError({ statusCode: 500, statusMessage: 'Falha temporária' })

    return { items: createEmployees(30, 1), total: 1, nextOffset: null }
  })

  try {
    await renderSuspended(App, { route: '/' })
    const header = screen.getByRole('banner')
    await screen.findByRole('heading', { name: 'Profissional 1' })
    const searchbox = screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' })

    await fireEvent.update(searchbox, 'ele')
    await fireEvent.update(searchbox, '  eletricista  ')
    expect(requests).toHaveLength(1)
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1]?.searchParams.get('q')).toBe('eletricista')
    expect(requests[1]?.searchParams.get('offset')).toBe('0')
    const results = screen.getByRole('region', { name: 'Resultados da busca' })
    expect(within(results).getByRole('status').textContent)
      .toContain('Carregando profissionais...')
    expect(screen.getAllByText('Carregando profissionais...')).toHaveLength(1)
    expect(within(screen.getByRole('search', { name: 'Buscar profissionais' })).queryByRole('status')).toBeNull()
    expect(screen.getByRole('banner')).toBe(header)
    expect(within(results).queryByRole('article')).toBeNull()
    expect(within(results).queryByText('1 profissionais encontrados')).toBeNull()
    expect(within(results).getAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(12)

    resolveSearch?.({
      items: createEmployees(20, 1),
      total: 5,
      nextOffset: null,
    })
    expect(await screen.findByRole('heading', { name: 'Profissional 21' })).toBeDefined()
    expect(within(results).queryAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(0)
    expect(screen.getByText('5 profissionais encontrados')).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Profissional 1' })).toBeNull()
    expect(requests).toHaveLength(2)

    await fireEvent.update(screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' }), 'encanador')
    await waitFor(() => expect(requests.map(request => request.searchParams.get('q'))).toContain('encanador'))

    const error = await screen.findByRole('alert')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.queryByText('5 profissionais encontrados')).toBeNull()
    expect(screen.queryByText('Nenhum profissional encontrado')).toBeNull()

    failPlumberSearch = false
    await fireEvent.click(within(error).getByTestId('catalog-retry-search'))
    expect(await screen.findByRole('heading', { name: 'Profissional 31' })).toBeDefined()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(requests.at(-1)?.searchParams.get('q')).toBe('encanador')
  }
  finally {
    resolveSearch?.({ items: [], total: 0, nextOffset: null })
    unregister()
  }
})
