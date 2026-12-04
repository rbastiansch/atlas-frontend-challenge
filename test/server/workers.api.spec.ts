import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup, url } from '@nuxt/test-utils/e2e'
import { workers } from '../../app/data/workers'

type Worker = (typeof workers)[number]

interface WorkerPage {
  items: Worker[]
  total: number
  nextOffset: number | null
}

async function getJson(path: string) {
  const response = await fetch(url(path), {
    headers: { accept: 'application/json' },
  })
  const contentType = response.headers.get('content-type') ?? ''

  expect(contentType).toContain('application/json')

  return {
    response,
    body: await response.json() as unknown,
  }
}

function workerIds(items: Worker[]) {
  return items.map(worker => worker.id)
}

function sortedIds(direction: 'asc' | 'desc') {
  return [...workers]
    .sort((a, b) => {
      const priceOrder = direction === 'asc' ? a.price - b.price : b.price - a.price
      return priceOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    })
    .map(worker => worker.id)
}

describe('workers HTTP API', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    port: 4179,
  })

  it('returns the first two default pages with exact fixture IDs and no overlap', async () => {
    const first = await getJson('/api/workers')
    const second = await getJson('/api/workers?offset=12')
    const firstPage = first.body as WorkerPage
    const secondPage = second.body as WorkerPage

    expect(first.response.status).toBe(200)
    expect(firstPage.items).toHaveLength(12)
    expect(firstPage.items.map(worker => worker.profile_img))
      .toEqual(workers.slice(0, 12).map(worker => worker.profile_img))
    expect(firstPage.total).toBe(workers.length)
    expect(firstPage.nextOffset).toBe(12)
    expect(workerIds(firstPage.items)).toEqual(workers.slice(0, 12).map(worker => worker.id))

    expect(second.response.status).toBe(200)
    expect(secondPage.items).toHaveLength(12)
    expect(secondPage.total).toBe(workers.length)
    expect(secondPage.nextOffset).toBeNull()
    expect(workerIds(secondPage.items)).toEqual(workers.slice(12, 24).map(worker => worker.id))
    expect(workerIds(firstPage.items).some(id => workerIds(secondPage.items).includes(id))).toBe(false)
  })

  it('searches names and professions without case or accent sensitivity', async () => {
    const nameResult = await getJson('/api/workers?q=fABio')
    const professionResult = await getJson('/api/workers?q=ELETRIC%C3%8DSTA')
    const expectedNameIds = workers
      .filter(worker => worker.name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('fabio'))
      .map(worker => worker.id)
    const expectedProfessionIds = workers
      .filter(worker => worker.profession.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('eletricista'))
      .map(worker => worker.id)

    expect(nameResult.response.status).toBe(200)
    expect(workerIds((nameResult.body as WorkerPage).items)).toEqual(expectedNameIds)
    expect(professionResult.response.status).toBe(200)
    expect(workerIds((professionResult.body as WorkerPage).items)).toEqual(expectedProfessionIds)
  })

  it('treats search text as a literal substring rather than a SQL wildcard', async () => {
    const { response, body } = await getJson('/api/workers?q=%25')

    expect(response.status).toBe(200)
    expect(body).toEqual({ items: [], total: 0, nextOffset: null })
  })

  it.each([
    ['price-asc', 'asc'],
    ['price-desc', 'desc'],
  ] as const)('orders by %s with worker ID as the stable tie-breaker', async (sort, direction) => {
    const { response, body } = await getJson(`/api/workers?sort=${sort}`)

    expect(response.status).toBe(200)
    expect(workerIds((body as WorkerPage).items)).toEqual(sortedIds(direction).slice(0, 12))
  })

  it('reports filtered and past-end page metadata consistently', async () => {
    const filteredPastEnd = await getJson('/api/workers?q=Ribeiro&offset=12')
    const beyondCatalog = await getJson('/api/workers?offset=48')

    expect(filteredPastEnd.response.status).toBe(200)
    expect(filteredPastEnd.body).toEqual({ items: [], total: 8, nextOffset: null })
    expect(beyondCatalog.response.status).toBe(200)
    expect(beyondCatalog.body).toEqual({ items: [], total: workers.length, nextOffset: null })
  })

  it('returns a worker by ID and a real 404 for an unknown ID', async () => {
    const detail = await getJson('/api/workers/1')
    const missing = await getJson('/api/workers/99999')

    expect(detail.response.status).toBe(200)
    expect(detail.body).toEqual(workers.find(worker => worker.id === '1'))
    expect(missing.response.status).toBe(404)
  })

  it.each([
    '/api/workers?sort=price-random',
    '/api/workers?offset=-1',
    '/api/workers?offset=not-a-number',
    '/api/workers?q=Ana&q=F%C3%A1bio',
    '/api/workers?sort=price-asc&sort=price-desc',
    '/api/workers?offset=0&offset=12',
  ])('rejects invalid or repeated query input: %s', async (path) => {
    const { response } = await getJson(path)

    expect(response.status).toBe(400)
  })
})
