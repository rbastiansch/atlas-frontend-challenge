import type { H3Event } from 'h3'
import { employeePageSchema } from '#shared/schemas/employee'
import { measureCatalogDatabase } from './catalog-request-timing'
import { getEmployeesPage } from './employees'

// Nitro's default cache driver is in-memory, so instances do not share this entry unless a cache provider is configured.
const getDefaultFirstPage = defineCachedFunction(
  async (event: H3Event) => employeePageSchema.parse(
    await measureCatalogDatabase(event, () => getEmployeesPage('', '', 0)),
  ),
  {
    name: 'catalog-default-first-page',
    maxAge: 60,
    swr: true,
    getKey: () => 'default-first-page-v1',
  },
)

export function getCatalogEmployeesPage(
  event: H3Event,
  query: string,
  sort: string,
  offset: number,
  minPrice?: number,
  maxPrice?: number,
) {
  if (!query && !sort && offset === 0 && minPrice === undefined && maxPrice === undefined) {
    return getDefaultFirstPage(event)
  }

  return measureCatalogDatabase(event, () => getEmployeesPage(query, sort, offset, minPrice, maxPrice))
}
