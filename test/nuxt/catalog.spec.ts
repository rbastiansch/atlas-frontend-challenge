import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/vue'
import { registerEndpoint, renderSuspended } from '@nuxt/test-utils/runtime'
import { clearNuxtData } from '#app'
import { defineComponent, h, onMounted, ref } from 'vue'
import App from '~/app.vue'
import type { CatalogSort, Employee, EmployeePage } from '#shared/types/employee'
import { useCatalogEmployees } from '~/composables/useCatalogEmployees'

afterEach(cleanup)

it('reconnects the pagination observer when the sentinel element changes', async () => {
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
  const initialTarget = document.createElement('div')
  const replacementTarget = document.createElement('div')
  const observers: Array<{
    observedTarget: Element | undefined
    disconnect: ReturnType<typeof vi.fn>
  }> = []
  vi.stubGlobal('IntersectionObserver', class {
    observedTarget: Element | undefined
    readonly disconnect = vi.fn()

    constructor(_callback: (entries: IntersectionObserverEntry[]) => void) {
      observers.push(this)
    }

    observe(target: Element) {
      this.observedTarget = target
    }

    unobserve() {}
  })

  const unregister = registerEndpoint('/api/employees', () => ({
    items: createEmployees(0, 12),
    total: 24,
    nextOffset: 12,
  }))
  const Harness = defineComponent({
    setup() {
      const search = ref('')
      const sort = ref<CatalogSort>('')
      const minPrice = ref<number | undefined>()
      const maxPrice = ref<number | undefined>()
      const catalog = useCatalogEmployees({ search, sort, minPrice, maxPrice })
      onMounted(() => catalog.setSentinel(initialTarget))

      return () => h('button', {
        type: 'button',
        onClick: () => catalog.setSentinel(replacementTarget),
      }, 'Substituir sentinel')
    },
  })

  try {
    await renderSuspended(Harness)
    await waitFor(() => expect(observers[0]?.observedTarget).toBe(initialTarget))

    await fireEvent.click(screen.getByRole('button', { name: 'Substituir sentinel' }))

    await waitFor(() => expect(observers[1]?.observedTarget).toBe(replacementTarget))
    expect(observers[0]?.disconnect).toHaveBeenCalledOnce()
  }
  finally {
    unregister()
    vi.unstubAllGlobals()
  }
})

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
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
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
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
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
    unobserve() {}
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

it('ignores a pending pagination response after filters change', async () => {
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
  let triggerIntersection: (() => void) | undefined
  let resolveNextPage: ((result: EmployeePage) => void) | undefined
  const nextPage = new Promise<EmployeePage>((resolve) => {
    resolveNextPage = resolve
  })
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: Pick<IntersectionObserverEntry, 'isIntersecting'>[]) => void) {
      triggerIntersection = () => callback([{ isIntersecting: true }])
    }

    observe() {}
    unobserve() {}
    disconnect() {}
  })

  const unregister = registerEndpoint('/api/employees', (event) => {
    const url = new URL(event.path, 'http://localhost')
    if (url.searchParams.get('q') === 'atual') {
      return { items: createEmployees(40, 1), total: 1, nextOffset: null }
    }
    if (url.searchParams.get('offset') === '12') return nextPage
    return { items: createEmployees(0, 12), total: 24, nextOffset: 12 }
  })

  try {
    await renderSuspended(App, { route: '/' })
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(12))
    triggerIntersection?.()
    await waitFor(() => expect(screen.getAllByRole('status').some(status => status.textContent?.includes('Carregando mais'))).toBe(true))

    await fireEvent.update(screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' }), 'atual')
    expect(await screen.findByRole('heading', { name: 'Profissional 41' })).toBeDefined()
    resolveNextPage?.({ items: createEmployees(12, 12), total: 24, nextOffset: null })
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(screen.getByRole('heading', { name: 'Profissional 41' })).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Profissional 13' })).toBeNull()
  }
  finally {
    resolveNextPage?.({ items: [], total: 0, nextOffset: null })
    unregister()
    vi.unstubAllGlobals()
  }
})

it('ignores an older first-page response after a newer filter request succeeds', async () => {
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
  const pendingSearches = new Map<string, (result: EmployeePage) => void>()
  const requests: string[] = []
  const unregister = registerEndpoint('/api/employees', (event) => {
    const url = new URL(event.path, 'http://localhost')
    const query = url.searchParams.get('q') ?? ''
    requests.push(query)

    if (!query) return { items: createEmployees(0, 1), total: 1, nextOffset: null }

    return new Promise<EmployeePage>((resolve) => {
      pendingSearches.set(query, resolve)
    })
  })

  try {
    await renderSuspended(App, { route: '/' })
    await screen.findByRole('heading', { name: 'Profissional 1' })
    const searchbox = screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' })

    await fireEvent.update(searchbox, 'antigo')
    await waitFor(() => expect(pendingSearches.has('antigo')).toBe(true))
    await fireEvent.update(searchbox, 'atual')
    await waitFor(() => expect(pendingSearches.has('atual')).toBe(true))

    pendingSearches.get('atual')?.({ items: createEmployees(20, 1), total: 1, nextOffset: null })
    await screen.findByRole('heading', { name: 'Profissional 21' })
    pendingSearches.get('antigo')?.({ items: createEmployees(10, 1), total: 1, nextOffset: null })
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(screen.getByRole('heading', { name: 'Profissional 21' })).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Profissional 11' })).toBeNull()
    expect(requests.filter(query => query === 'antigo')).toHaveLength(1)
    expect(requests.filter(query => query === 'atual')).toHaveLength(1)
  }
  finally {
    unregister()
  }
})

it('debounces text search and replaces previous results with skeletons during loading', async () => {
  clearNuxtData(key => key.startsWith('catalog-first-page:'))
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
    await waitFor(() => expect(requests.some(request => request.searchParams.get('q') === 'eletricista')).toBe(true))
    const electricianRequest = requests.find(request => request.searchParams.get('q') === 'eletricista')
    expect(electricianRequest?.searchParams.get('offset')).toBe('0')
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
    expect(requests.filter(request => request.searchParams.get('q') === 'eletricista')).toHaveLength(1)

    await fireEvent.update(screen.getByRole('searchbox', { name: 'Buscar por nome ou profissão' }), 'encanador')
    await waitFor(() => expect(requests.some(request => request.searchParams.get('q') === 'encanador')).toBe(true))

    const error = await screen.findByRole('alert')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.queryByText('5 profissionais encontrados')).toBeNull()
    expect(screen.queryByText('Nenhum profissional encontrado')).toBeNull()

    failPlumberSearch = false
    await fireEvent.click(within(error).getByTestId('catalog-retry-search'))
    expect(await screen.findByRole('heading', { name: 'Profissional 31' })).toBeDefined()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(requests.filter(request => request.searchParams.get('q') === 'encanador').length).toBeGreaterThan(1)
  }
  finally {
    resolveSearch?.({ items: [], total: 0, nextOffset: null })
    unregister()
  }
})
