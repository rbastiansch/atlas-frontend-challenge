import { isEmpty } from 'ramda'
import type { CatalogSort, Employee, EmployeePage } from '#shared/types/employee'
import { getCatalogLogger } from '~/utils/catalog-logger'
import { Catalog, CatalogRequest, LogLevel, elapsedMs } from '#shared/logger'
import { isRequestCancellation } from '~/utils/request-cancellation'

function requestLogs(operation: CatalogRequest, signal?: AbortSignal) {
  const log = getCatalogLogger()
  const started = performance.now()

  return {
    onResponse({ response }: { response: Response }) {
      const level = response.ok ? LogLevel.Info : response.status >= 500 ? LogLevel.Error : LogLevel.Warn
      log?.[level](Catalog.Request, {
        operation,
        status: response.status,
        duration_ms: elapsedMs(started),
      })
    },
    onRequestError({ error }: { error: Error }) {
      if (isRequestCancellation(error, signal)) return
      log?.error(Catalog.RequestFailed, { operation, reason: 'network', duration_ms: elapsedMs(started) })
    },
  }
}

export function fetchEmployees(search: string, sort: CatalogSort, offset: number, minPrice?: number, maxPrice?: number, signal?: AbortSignal) {
  const q = search.trim()

  return $fetch<EmployeePage>('/api/employees', {
    ...requestLogs(offset === 0 ? CatalogRequest.List : CatalogRequest.NextPage, signal),
    query: {
      q: isEmpty(q) ? undefined : q,
      sort: sort || undefined,
      offset,
      minPrice,
      maxPrice,
    },
    retry: 0,
    signal,
  })
}

export function fetchEmployee(id: string) {
  return $fetch<Employee>(`/api/employees/${encodeURIComponent(id)}`, {
    ...requestLogs(CatalogRequest.Profile),
    retry: 0,
  })
}
