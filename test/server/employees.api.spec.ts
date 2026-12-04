import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { setup, url } from '@nuxt/test-utils/e2e'
import { employees } from '../../app/data/employees'

import type { Employee, EmployeePage } from '../../shared/types/employee'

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

function employeeIds(items: Employee[]) {
  return items.map(employee => employee.id)
}

function sortedIds(direction: 'asc' | 'desc') {
  return [...employees]
    .sort((a, b) => {
      const priceOrder = direction === 'asc' ? a.price - b.price : b.price - a.price
      return priceOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    })
    .map(employee => employee.id)
}

describe('employees HTTP API', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    port: 4179,
  })

  it('returns the first two default pages with exact fixture IDs and no overlap', async () => {
    const first = await getJson('/api/employees')
    const second = await getJson('/api/employees?offset=12')
    const firstPage = first.body as EmployeePage
    const secondPage = second.body as EmployeePage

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
    expect(secondPage.nextOffset).toBeNull()
    expect(employeeIds(secondPage.items)).toEqual(employees.slice(12, 24).map(employee => employee.id))
    expect(employeeIds(firstPage.items).some(id => employeeIds(secondPage.items).includes(id))).toBe(false)
  })

  it('searches names and professions without case or accent sensitivity', async () => {
    const nameResult = await getJson('/api/employees?q=fABio')
    const professionResult = await getJson('/api/employees?q=ELETRIC%C3%8DSTA')
    const expectedNameIds = employees
      .filter(employee => employee.name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('fabio'))
      .map(employee => employee.id)
    const expectedProfessionIds = employees
      .filter(employee => employee.profession.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().includes('eletricista'))
      .map(employee => employee.id)

    expect(nameResult.response.status).toBe(200)
    expect(employeeIds((nameResult.body as EmployeePage).items)).toEqual(expectedNameIds)
    expect(professionResult.response.status).toBe(200)
    expect(employeeIds((professionResult.body as EmployeePage).items)).toEqual(expectedProfessionIds)
  })

  it('treats search text as a literal substring rather than a SQL wildcard', async () => {
    const { response, body } = await getJson('/api/employees?q=%25')

    expect(response.status).toBe(200)
    expect(body).toEqual({ items: [], total: 0, nextOffset: null })
  })

  it.each([
    ['price-asc', 'asc'],
    ['price-desc', 'desc'],
  ] as const)('orders by %s with employee ID as the stable tie-breaker', async (sort, direction) => {
    const { response, body } = await getJson(`/api/employees?sort=${sort}`)

    expect(response.status).toBe(200)
    expect(employeeIds((body as EmployeePage).items)).toEqual(sortedIds(direction).slice(0, 12))
  })

  it('reports filtered and past-end page metadata consistently', async () => {
    const filteredPastEnd = await getJson('/api/employees?q=Ribeiro&offset=12')
    const beyondCatalog = await getJson('/api/employees?offset=48')

    expect(filteredPastEnd.response.status).toBe(200)
    expect(filteredPastEnd.body).toEqual({ items: [], total: 8, nextOffset: null })
    expect(beyondCatalog.response.status).toBe(200)
    expect(beyondCatalog.body).toEqual({ items: [], total: employees.length, nextOffset: null })
  })

  it('returns an employee by ID and a real 404 for an unknown ID', async () => {
    const detail = await getJson('/api/employees/1')
    const missing = await getJson('/api/employees/99999')

    expect(detail.response.status).toBe(200)
    expect(detail.body).toEqual(employees.find(employee => employee.id === '1'))
    expect(missing.response.status).toBe(404)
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
  ])('rejects invalid or repeated query input: %s', async (path) => {
    const { response } = await getJson(path)

    expect(response.status).toBe(400)
  })
})
