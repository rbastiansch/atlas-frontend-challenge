import { isEmpty } from 'ramda'
import type { CatalogSort, EmployeePage } from '#shared/types/employee'

export function fetchEmployees(search: string, sort: CatalogSort, offset: number) {
  const q = search.trim()

  return $fetch<EmployeePage>('/api/employees', {
    query: {
      q: isEmpty(q) ? undefined : q,
      sort: sort || undefined,
      offset,
    },
    retry: 0,
  })
}
