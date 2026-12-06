import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import type { CatalogFilterRefs, CatalogSentinelTarget } from '~/types/catalog'
import { fetchEmployees } from '~/services/employees'
import { isValidCatalogPriceRange } from '#shared/catalog-price'
import type { Employee } from '#shared/types/employee'

export async function useCatalogEmployees({ search, sort, minPrice, maxPrice }: CatalogFilterRefs) {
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

  const debouncedSearch = useDebounceFn(fetchFirstPage, 300)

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
      if (!isValidCatalogPriceRange(minimum, maximum)) return

      const isOnlySearchChange = query !== previousQuery
        && currentSort === previousSort
        && minimum === previousMin
        && maximum === previousMax

      if (isOnlySearchChange) {
        void debouncedSearch(version)
        return
      }

      void fetchFirstPage(version)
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

  const { data: initialPage, error: initialFetchError } = await useAsyncData(
    `catalog-initial-page:${JSON.stringify([search.value.trim(), sort.value, minPrice.value, maxPrice.value])}`,
    () => fetchEmployees(search.value, sort.value, 0, minPrice.value, maxPrice.value),
  )

  if (requestVersion === 0) {
    employees.value = initialPage.value?.items ?? []
    total.value = initialPage.value?.total ?? null
    nextOffset.value = initialPage.value?.nextOffset ?? null
    firstPageError.value = Boolean(initialFetchError.value)
    isLoading.value = false
  }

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
