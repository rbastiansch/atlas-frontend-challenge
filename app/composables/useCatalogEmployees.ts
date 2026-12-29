import { fetchEmployees } from '~/services/employees'
import type { Employee, EmployeePage } from '#shared/types/employee'
import type { LogAttributes } from '#shared/logger'
import { Catalog, elapsedMs } from '#shared/logger'
import { getCatalogLogger } from '~/utils/catalog-logger'
import { isValidCatalogPriceRange } from '#shared/catalog-price'
import type { CatalogFilterRefs, CatalogSentinelTarget } from '~/types/catalog'
import { useDebounceFn, useIntersectionObserver } from '@vueuse/core'
import { useId } from 'vue'
import type { AsyncDataHandlerContext, AsyncDataRequestStatus, NuxtApp } from '#app'

const InitialPageStatus = {
  Idle: 'idle',
  Pending: 'pending',
  Success: 'success',
  Error: 'error',
} as const satisfies Record<string, AsyncDataRequestStatus>

export function useCatalogEmployees(filters: CatalogFilterRefs) {
  const log = getCatalogLogger()
  const employees = ref<Employee[]>([])
  const total = ref<number | null>(null)
  const nextOffset = ref<number | null>(null)
  const isLoading = ref(true)
  const isLoadingNext = ref(false)
  const firstPageError = ref(false)
  const paginationError = ref(false)
  const sentinel = shallowRef<HTMLElement | null>(null)
  const instanceId = useId()
  let controller = new AbortController()
  let acceptsInitialPage = true

  function setSentinel(element: CatalogSentinelTarget) {
    sentinel.value = typeof HTMLElement !== 'undefined' && element instanceof HTMLElement ? element : null
  }

  function requestPage(offset: number, signal: AbortSignal) {
    return fetchEmployees(filters.search.value, filters.sort.value, offset, filters.minPrice.value, filters.maxPrice.value, signal)
  }

  async function loadInitialPage(_nuxtApp: NuxtApp, { signal }: AsyncDataHandlerContext): Promise<EmployeePage> {
    const hasValidPriceRange = isValidCatalogPriceRange(filters.minPrice.value, filters.maxPrice.value)
    if (!hasValidPriceRange) return { items: [], total: 0, nextOffset: null }
    return requestPage(0, signal)
  }

  const { data: initialPage, status, clear } = useLazyAsyncData(
    `catalog-first-page:${instanceId}`,
    loadInitialPage,
    { timeout: import.meta.server ? 800 : undefined },
  )

  function applyFirstPage(result: Awaited<ReturnType<typeof fetchEmployees>>) {
    employees.value = result.items
    total.value = result.total
    nextOffset.value = result.nextOffset
  }

  watch(status, (state) => {
    const hasInitialRequestSettled = state !== InitialPageStatus.Idle && state !== InitialPageStatus.Pending
    const shouldApplyInitialResult = acceptsInitialPage && hasInitialRequestSettled
    if (!shouldApplyInitialResult) return

    const successfulPage = state === InitialPageStatus.Success ? initialPage.value : undefined
    if (successfulPage) applyFirstPage(successfulPage)
    firstPageError.value = state === InitialPageStatus.Error
    isLoading.value = false
  }, { immediate: true, flush: 'sync' })

  async function fetchFirstPage(signal: AbortSignal) {
    employees.value = []
    total.value = null
    nextOffset.value = null
    isLoading.value = true
    firstPageError.value = false

    try {
      const result = await requestPage(0, signal)
      if (!signal.aborted) applyFirstPage(result)
    }
    catch {
      if (!signal.aborted) firstPageError.value = true
    }
    finally {
      if (!signal.aborted) isLoading.value = false
    }
  }

  function cancelRequests() {
    const initialPagePending = acceptsInitialPage && status.value === InitialPageStatus.Pending
    acceptsInitialPage = false
    if (initialPagePending) clear()
    controller.abort()
  }

  function resetPagination() {
    cancelRequests()
    controller = new AbortController()
    nextOffset.value = null
    paginationError.value = false
    isLoadingNext.value = false
    return controller.signal
  }

  function retryFirstPage() {
    log?.info(Catalog.Retry, { page: 'first' })
    return fetchFirstPage(resetPagination())
  }

  async function loadNextPage(retry = false) {
    const offset = nextOffset.value
    const canLoadNextPage = offset !== null
      && !isLoading.value
      && !isLoadingNext.value
      && (!paginationError.value || retry)
    if (!canLoadNextPage) return
    if (retry) log?.info(Catalog.Retry, { page: 'next' })

    const { signal } = controller
    isLoadingNext.value = true
    paginationError.value = false

    try {
      const result = await requestPage(offset, signal)
      if (signal.aborted) return

      const existingIds = new Set(employees.value.map(employee => employee.id))
      employees.value = [...employees.value, ...result.items.filter(employee => !existingIds.has(employee.id))]
      total.value = result.total
      nextOffset.value = result.nextOffset
    }
    catch {
      if (!signal.aborted) paginationError.value = true
    }
    finally {
      if (!signal.aborted) isLoadingNext.value = false
    }
  }

  async function refreshFirstPage(signal: AbortSignal, changes: LogAttributes, changedAt: number) {
    const waitMs = elapsedMs(changedAt)
    log?.info(Catalog.FiltersChanged, { ...changes, wait_ms: waitMs })
    await fetchFirstPage(signal)
    if (!log || signal.aborted) return

    await nextTick()
    if (signal.aborted) return
    log.info(Catalog.SearchCompleted, { ...changes, wait_ms: waitMs, duration_ms: elapsedMs(changedAt), success: !firstPageError.value })
  }

  const debouncedSearch = useDebounceFn(refreshFirstPage, 300)

  watch(
    [() => filters.search.value.trim(), filters.sort, filters.minPrice, filters.maxPrice],
    ([query, currentSort, minimum, maximum], [previousQuery, previousSort, previousMin, previousMax]) => {
      debouncedSearch.cancel()
      const signal = resetPagination()
      firstPageError.value = false
      isLoading.value = false
      if (!isValidCatalogPriceRange(minimum, maximum)) {
        log?.warn(Catalog.InvalidPriceRange)
        return
      }

      const changes = {
        search_changed: query !== previousQuery,
        sort_changed: currentSort !== previousSort,
        price_changed: minimum !== previousMin || maximum !== previousMax,
      }
      const isOnlySearchChange = changes.search_changed && !changes.sort_changed && !changes.price_changed
      const changedAt = performance.now()

      if (isOnlySearchChange) {
        void debouncedSearch(signal, changes, changedAt)
        return
      }

      void refreshFirstPage(signal, changes, changedAt)
    },
  )

  const paginationTarget = computed(() =>
    nextOffset.value !== null && !isLoading.value && !isLoadingNext.value && !paginationError.value
      ? sentinel.value
      : null,
  )
  useIntersectionObserver(paginationTarget, (entries) => {
    if (entries.some(entry => entry.isIntersecting)) void loadNextPage()
  }, { rootMargin: '0px 0px 240px 0px' })

  onScopeDispose(() => {
    debouncedSearch.cancel()
    cancelRequests()
  })

  return {
    employees,
    total,
    isLoading,
    isLoadingNext,
    firstPageError,
    paginationError,
    setSentinel,
    retryFirstPage,
    retryNextPage: () => loadNextPage(true),
  }
}
