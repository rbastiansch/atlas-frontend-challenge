import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup, url } from '@nuxt/test-utils/e2e'
import { z } from 'zod'
import { employees } from '#project/app/data/employees'
import { employeePageSchema, employeeSchema } from '#shared/schemas/employee'
import type { Employee } from '#shared/types/employee'

async function getResponse(path: string) {
  const response = await fetch(url(path), {
    headers: { accept: 'application/json' },
  })
  const contentType = response.headers.get('content-type') ?? ''

  expect(contentType).toContain('application/json')

  return response
}

async function getJson<S extends z.ZodType>(path: string, schema: S) {
  const response = await getResponse(path)
  const body = z.parse(schema, await response.json())
  return { response, body }
}

function getEmployeePage(path: string) {
  return getJson(path, employeePageSchema)
}

function employeeIds(items: Employee[]) {
  return items.map(employee => employee.id)
}

function canonicalHref(html: string) {
  const tag = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/)?.[0]
  return tag?.match(/\bhref="([^"]+)"/)?.[1]
}

function sortedIds(direction: 'asc' | 'desc') {
  return [...employees]
    .sort((a, b) => {
      const priceOrder = direction === 'asc' ? a.price - b.price : b.price - a.price
      return priceOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    })
    .map(employee => employee.id)
}

function nameSortedIds() {
  return [...employees]
    .sort((a, b) => {
      const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
      const normalizedA = normalize(a.name)
      const normalizedB = normalize(b.name)
      const nameOrder = normalizedA < normalizedB ? -1 : normalizedA > normalizedB ? 1 : 0
      return nameOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    })
    .map(employee => employee.id)
}

describe('employees HTTP API', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    port: 4179,
  })

  it('returns the first two default pages with exact fixture IDs and no overlap', async () => {
    const first = await getEmployeePage('/api/employees')
    const second = await getEmployeePage('/api/employees?offset=12')
    const firstPage = first.body
    const secondPage = second.body

    expect(first.response.status).toBe(200)
    expect(firstPage.items).toHaveLength(12)
    expect(firstPage.items.map(employee => employee.profile_img))
      .toEqual(employees.slice(0, 12).map(employee => employee.profile_img))
    expect(firstPage.total).toBe(employees.length)
    expect(firstPage.nextOffset).toBe(12)
    expect(employeeIds(firstPage.items)).toEqual(employees.slice(0, 12).map(employee => employee.id))

    expect(second.response.status).toBe(200)
    expect(secondPage.items).toHaveLength(12)
    expect(secondPage.total).toBe(employees.length)
    expect(secondPage.nextOffset).toBe(24)
    expect(employeeIds(secondPage.items)).toEqual(employees.slice(12, 24).map(employee => employee.id))
    expect(employeeIds(firstPage.items).some(id => employeeIds(secondPage.items).includes(id))).toBe(false)
  })

  it('renders the default first page and profile links in direct-request HTML', async () => {
    const response = await fetch(url('/'))
    const html = await response.text()
    const profileIds = [...html.matchAll(/href="\/employee\/([^"?#]+)[^"]*"/g)].map(match => match[1])

    expect(response.status).toBe(200)
    expect(profileIds).toEqual(employees.slice(0, 12).map(employee => employee.id))
    expect(canonicalHref(html)).toBe(new URL(url('/')).origin + '/')
    for (const employee of employees.slice(0, 12)) {
      expect(html).toContain(employee.name)
      expect(html).toContain(employee.profession)
    }
    expect(html).toContain('__NUXT_DATA__')
  })

  it('renders a directly requested search result instead of the default catalog', async () => {
    const response = await fetch(url('/?q=Adriana%20Almeida'))
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).toContain('Adriana Almeida')
    expect(html).toMatch(/href="\/employee\/1(?:\?|"|#)/)
    expect(html).not.toMatch(/href="\/employee\/2(?:\?|"|#)/)
    expect(canonicalHref(html)).toBe(new URL(url('/')).origin + '/')
  })

  it('renders the invalid price range alert without suggesting the search found no profiles', async () => {
    const response = await fetch(url('/?minPrice=250&maxPrice=200'))
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).toContain('O preço mínimo deve ser menor ou igual ao máximo.')
    expect(html).not.toContain('Nenhum profissional encontrado')
    expect(html).not.toMatch(/>\s*0 profissionais encontrados\s*</)
  })

  it('searches names and professions without case or accent sensitivity', async () => {
    const nameResult = await getEmployeePage('/api/employees?q=aLvArO')
    const professionResult = await getEmployeePage('/api/employees?q=ELETRIC%C3%8DSTA')
    const expectedNameIds = employees
      .filter(employee => employee.name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('alvaro'))
      .map(employee => employee.id)
    const expectedProfessionIds = employees
      .filter(employee => employee.profession.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('eletricista'))
      .map(employee => employee.id)

    expect(nameResult.response.status).toBe(200)
    expect(nameResult.body.total).toBe(expectedNameIds.length)
    expect(employeeIds(nameResult.body.items)).toEqual(expectedNameIds.slice(0, 12))
    expect(professionResult.response.status).toBe(200)
    expect(professionResult.body.total).toBe(expectedProfessionIds.length)
    expect(employeeIds(professionResult.body.items)).toEqual(expectedProfessionIds.slice(0, 12))
  })

  it('treats search text as a literal substring rather than a SQL wildcard', async () => {
    const { response, body } = await getEmployeePage('/api/employees?q=%25')

    expect(response.status).toBe(200)
    expect(body).toEqual({ items: [], total: 0, nextOffset: null })
  })

  it.each([
    ['price-asc', 'asc'],
    ['price-desc', 'desc'],
  ] as const)('orders by %s with employee ID as the stable tie-breaker', async (sort, direction) => {
    const { response, body } = await getEmployeePage(`/api/employees?sort=${sort}`)

    expect(response.status).toBe(200)
    expect(employeeIds(body.items)).toEqual(sortedIds(direction).slice(0, 12))
  })

  it('orders names without case or accent sensitivity before paginating', async () => {
    const first = await getEmployeePage('/api/employees?sort=name-asc')
    const second = await getEmployeePage('/api/employees?sort=name-asc&offset=12')
    const expectedIds = nameSortedIds()

    expect(first.response.status).toBe(200)
    expect(second.response.status).toBe(200)
    expect(employeeIds(first.body.items)).toEqual(expectedIds.slice(0, 12))
    expect(employeeIds(second.body.items)).toEqual(expectedIds.slice(12, 24))
    expect(employeeIds(first.body.items).some(id => employeeIds(second.body.items).includes(id))).toBe(false)
  })

  it('combines inclusive price bounds with search', async () => {
    const matching = await getEmployeePage('/api/employees?minPrice=100&maxPrice=100&q=Adriana%20Almeida')
    const nonmatching = await getEmployeePage('/api/employees?maxPrice=99.99&q=Adriana%20Almeida')

    expect(matching.response.status).toBe(200)
    expect(matching.body).toMatchObject({ total: 1, nextOffset: null })
    expect(employeeIds(matching.body.items)).toEqual(['1'])
    expect(nonmatching.response.status).toBe(200)
    expect(nonmatching.body).toEqual({ items: [], total: 0, nextOffset: null })
  })

  it('paginates and orders results with only a minimum price', async () => {
    const filter = 'minPrice=150&sort=price-desc'
    const first = await getEmployeePage(`/api/employees?${filter}`)
    const second = await getEmployeePage(`/api/employees?${filter}&offset=12`)
    const eligibleIds = new Set(employees.filter(employee => employee.price >= 150).map(employee => employee.id))
    const expectedIds = sortedIds('desc').filter(id => eligibleIds.has(id))

    expect(first.response.status).toBe(200)
    expect(second.response.status).toBe(200)
    expect(first.body).toMatchObject({ total: expectedIds.length, nextOffset: 12 })
    expect(second.body).toMatchObject({ total: expectedIds.length, nextOffset: 24 })
    expect(employeeIds(first.body.items)).toEqual(expectedIds.slice(0, 12))
    expect(employeeIds(second.body.items)).toEqual(expectedIds.slice(12, 24))
  })

  it('reports the final page and keeps totals for offsets beyond the result set', async () => {
    const lastOffset = 996
    const lastPage = await getEmployeePage(`/api/employees?offset=${lastOffset}`)
    const filteredPastEnd = await getEmployeePage('/api/employees?q=Almeida&offset=48')
    const beyondCatalog = await getEmployeePage(`/api/employees?offset=${employees.length}`)

    expect(lastPage.response.status).toBe(200)
    expect(lastPage.body).toEqual({ items: employees.slice(lastOffset), total: 1000, nextOffset: null })
    expect(filteredPastEnd.response.status).toBe(200)
    expect(filteredPastEnd.body).toEqual({ items: [], total: 40, nextOffset: null })
    expect(beyondCatalog.response.status).toBe(200)
    expect(beyondCatalog.body).toEqual({ items: [], total: employees.length, nextOffset: null })
  })

  it('returns an employee by ID and a real 404 for an unknown ID', async () => {
    const detail = await getJson('/api/employees/1000', employeeSchema)
    const missing = await getResponse('/api/employees/99999')

    expect(detail.response.status).toBe(200)
    expect(detail.body).toEqual(employees.find(employee => employee.id === '1000'))
    expect(missing.status).toBe(404)
  })

  it('returns 404 for a blank profile ID', async () => {
    const response = await getResponse('/api/employees/%20')

    expect(response.status).toBe(404)
  })

  it.each([
    '/api/employees?sort=price-random',
    '/api/employees?offset=-1',
    '/api/employees?offset=',
    '/api/employees?offset=1e2',
    '/api/employees?offset=9007199254740992',
    '/api/employees?offset=not-a-number',
    '/api/employees?q=Ana&q=F%C3%A1bio',
    '/api/employees?sort=price-asc&sort=price-desc',
    '/api/employees?offset=0&offset=12',
    '/api/employees?minPrice=-1',
    '/api/employees?maxPrice=abc',
    '/api/employees?minPrice=200&maxPrice=100',
    '/api/employees?maxPrice=120&maxPrice=180',
  ])('rejects invalid or repeated query input: %s', async (path) => {
    const response = await getResponse(path)

    expect(response.status).toBe(400)
  })
})
