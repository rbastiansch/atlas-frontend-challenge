import type { LocationQuery } from 'vue-router'

export const catalogQueryKeys = ['q', 'sort'] as const

export function getCatalogQuery(query: LocationQuery) {
  const result: Partial<Record<typeof catalogQueryKeys[number], string>> = {}

  for (const key of catalogQueryKeys) {
    const value = query[key]
    if (typeof value === 'string' && value.trim()) {
      result[key] = value
    }
  }

  return result
}
