import { isEmpty } from 'ramda'
import type { CatalogSort, Employee, EmployeePage } from '#shared/types/employee'

export function fetchEmployees(search: string, sort: CatalogSort, offset: number, minPrice?: number, maxPrice?: number) {
  const q = search.trim()

  return $fetch<EmployeePage>('/api/employees', {
    query: {
      q: isEmpty(q) ? undefined : q,
      sort: sort || undefined,
      offset,
      minPrice,
      maxPrice,
    },
    retry: 0,
  })
}

export function fetchEmployee(id: string) {
  return $fetch<Employee>(`/api/employees/${encodeURIComponent(id)}`, { retry: 0 })
}
