import { is } from 'ramda'
import type { LocationQuery } from 'vue-router'
import type { CatalogQuery } from '#project/app/types/catalog'
import { isValidCatalogPriceRange, parseCatalogPrice } from '#shared/catalog-price'

export function getCatalogQuery(query: LocationQuery): CatalogQuery {
  const result: CatalogQuery = {}

  for (const key of ['q', 'sort'] as const) {
    const value = query[key]
    const isNonBlankQueryValue = is(String, value) && Boolean(value.trim())
    if (!isNonBlankQueryValue) continue
    result[key] = value
  }

  const minPrice = parseCatalogPrice(is(String, query.minPrice) ? query.minPrice : undefined)
  const maxPrice = parseCatalogPrice(is(String, query.maxPrice) ? query.maxPrice : undefined)
  if (!isValidCatalogPriceRange(minPrice, maxPrice)) return result

  if (minPrice !== undefined) result.minPrice = String(minPrice)
  if (maxPrice !== undefined) result.maxPrice = String(maxPrice)

  return result
}
