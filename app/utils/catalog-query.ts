import { is } from 'ramda'
import type { LocationQuery } from 'vue-router'

export const catalogQueryKeys = ['q', 'sort'] as const

export function getCatalogQuery(query: LocationQuery) {
  const result: Partial<Record<typeof catalogQueryKeys[number], string>> = {}

  for (const key of catalogQueryKeys) {
    const value = query[key]
    const isNonBlankQueryValue = is(String, value) && Boolean(value.trim())
    if (isNonBlankQueryValue) {
      result[key] = value
    }
  }

  return result
}
