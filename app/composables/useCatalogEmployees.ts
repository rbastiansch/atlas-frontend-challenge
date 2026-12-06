import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import type { CatalogFilterRefs, CatalogSentinelTarget } from '~/types/catalog'
import { fetchEmployees } from '~/services/employees'
import { isValidCatalogPriceRange } from '#shared/catalog-price'
import type { Employee } from '#shared/types/employee'
import type { LogAttributes } from '#shared/logger'
import { Catalog, elapsedMs } from '#shared/logger'
import { getCatalogLogger } from '~/utils/catalog-logger'

export function useCatalogEmployees({ search, sort, minPrice, maxPrice }: CatalogFilterRefs) {
  const log = getCatalogLogger()
  const employees = ref<Employee[]>([])
  const total = ref<number | null>(null)
  const nextOffset = ref<number | null>(null)
  const isLoading = ref(true)
  const isLoadingNext = ref(false)
  const firstPageError = ref(false)
  const paginationError = ref(false)
  const sentinel = ref<HTMLElement | null>(null)
  function setSentinel(element: CatalogSentinelTarget) {
    const isSentinelElement = typeof HTMLElement !== 'undefined' && element instanceof HTMLElement
    sentinel.value = isSentinelElement ? element : null
  }
  let observer: IntersectionObserver | undefined
  let isMounted = false
  let requestVersion = 0

  async function fetchFirstPage(version: number) {
    isLoading.value = true
    firstPageError.value = false

    try {
      const result = await fetchEmployees(search.value, sort.value, 0, minPrice.value, maxPrice.value)

      if (version !== requestVersion) return

      employees.value = result.items
      total.value = result.total
      nextOffset.value = result.nextOffset
    } catch {
      if (version === requestVersion) {
        employees.value = []
        total.value = null
        firstPageError.value = true
      }
    } finally {
      if (version === requestVersion) isLoading.value = false
    }
  }

  async function retryFirstPage() {
    log?.info(Catalog.Retry, { page: 'first' })
    const version = ++requestVersion
    nextOffset.value = null
    paginationError.value = false
    await fetchFirstPage(version)
  }

  async function loadNextPage(retry = false) {
    const offset = nextOffset.value
    const canLoadNextPage = offset !== null
      && !isLoading.value
      && !isLoadingNext.value
      && (!paginationError.value || retry)
    if (!canLoadNextPage) return
    if (retry) log?.info(Catalog.Retry, { page: 'next' })

    const version = requestVersion
    isLoadingNext.value = true
    paginationError.value = false

    try {
      const result = await fetchEmployees(search.value, sort.value, offset, minPrice.value, maxPrice.value)

      const isCurrentPageRequest = version === requestVersion && nextOffset.value === offset
      if (!isCurrentPageRequest) return

      const existingIds = new Set(employees.value.map(employee => employee.id))
      employees.value = [...employees.value, ...result.items.filter(employee => !existingIds.has(employee.id))]
      total.value = result.total
      nextOffset.value = result.nextOffset
    } catch {
      const isCurrentPageRequest = version === requestVersion && nextOffset.value === offset
      if (isCurrentPageRequest) paginationError.value = true
    } finally {
      if (version === requestVersion) isLoadingNext.value = false
    }
  }

  async function refreshFirstPage(version: number, changes: LogAttributes, changedAt: number) {
    const waitMs = elapsedMs(changedAt)
    log?.info(Catalog.FiltersChanged, { ...changes, wait_ms: waitMs })
    await fetchFirstPage(version)
    if (!log || version !== requestVersion) return

    await nextTick()
    if (version !== requestVersion) return
    log.info(Catalog.SearchCompleted, { ...changes, wait_ms: waitMs, duration_ms: elapsedMs(changedAt), success: !firstPageError.value })
  }

  const debouncedSearch = useDebounceFn(refreshFirstPage, 300)

  watch(
    [() => search.value.trim(), sort, minPrice, maxPrice],
    ([query, currentSort, minimum, maximum], [previousQuery, previousSort, previousMin, previousMax]) => {
      debouncedSearch.cancel()
      const version = ++requestVersion
      nextOffset.value = null
      firstPageError.value = false
      paginationError.value = false
      isLoadingNext.value = false
      isLoading.value = false
      if (!isValidCatalogPriceRange(minimum, maximum)) {
        log?.warn(Catalog.InvalidPriceRange)
        return
      }
      isLoading.value = employees.value.length === 0

      const changes = {
        search_changed: query !== previousQuery,
        sort_changed: currentSort !== previousSort,
        price_changed: minimum !== previousMin || maximum !== previousMax,
      }

      const isOnlySearchChange = changes.search_changed && !changes.sort_changed && !changes.price_changed
      const changedAt = performance.now()

      if (isOnlySearchChange) {
        void debouncedSearch(version, changes, changedAt)
        return
      }

      void refreshFirstPage(version, changes, changedAt)
    },
  )

  function observeSentinel() {
    observer?.disconnect()
    observer = undefined

    const sentinelElement = sentinel.value
    const isReadyToObserveSentinel = isMounted
      && sentinelElement !== null
      && nextOffset.value !== null
      && !isLoading.value
      && !isLoadingNext.value
      && !paginationError.value
      && 'IntersectionObserver' in window
    if (!isReadyToObserveSentinel) return

    observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) void loadNextPage()
    }, { rootMargin: '0px 0px 240px 0px' })
    observer.observe(sentinelElement)
  }

  watch(
    [nextOffset, isLoading, isLoadingNext, paginationError, () => employees.value.length],
    () => {
      if (!isMounted) return
      void nextTick(observeSentinel)
    },
    { flush: 'post' },
  )

  onMounted(() => {
    isMounted = true
    observeSentinel()
  })

  onBeforeUnmount(() => {
    isMounted = false
    debouncedSearch.cancel()
    requestVersion += 1
    observer?.disconnect()
  })

  const initialSearch = search.value.trim()
  const initialSort = sort.value
  const initialMinPrice = minPrice.value
  const initialMaxPrice = maxPrice.value
  const { data: initialPage, status } = useLazyAsyncData(
    `catalog-initial-page:${JSON.stringify([initialSearch, initialSort, initialMinPrice, initialMaxPrice])}`,
    () => fetchEmployees(initialSearch, initialSort, 0, initialMinPrice, initialMaxPrice),
    { server: false },
  )

  watch(status, (state) => {
    if (requestVersion !== 0 || state === 'idle' || state === 'pending') return

    employees.value = initialPage.value?.items ?? []
    total.value = initialPage.value?.total ?? null
    nextOffset.value = initialPage.value?.nextOffset ?? null
    firstPageError.value = state === 'error'
    isLoading.value = false
  }, { immediate: true })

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
