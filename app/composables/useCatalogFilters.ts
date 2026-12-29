import { computed, onScopeDispose, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { LocationQuery } from 'vue-router'
import { Catalog } from '#shared/logger'
import { getCatalogLogger } from '~/utils/catalog-logger'
import type { CatalogQuery } from '~/types/catalog'
import { isValidCatalogPriceRange, parseCatalogPrice } from '#shared/catalog-price'
import { catalogSortValues } from '#shared/catalog-sort'
import type { CatalogSort } from '#shared/types/employee'

function normalizeRouteState({ q, sort, minPrice, maxPrice }: LocationQuery) {
  return {
    q: typeof q === 'string' && q.trim() ? q : '',
    sort: catalogSortValues.find(value => value === sort) ?? '',
    minPrice: parseCatalogPrice(typeof minPrice === 'string' ? minPrice : undefined),
    maxPrice: parseCatalogPrice(typeof maxPrice === 'string' ? maxPrice : undefined),
  }
}

function stateKey(state: ReturnType<typeof normalizeRouteState>) {
  return JSON.stringify([state.q, state.sort, state.minPrice, state.maxPrice])
}

export function useCatalogFilters() {
  const log = getCatalogLogger()
  const route = useRoute()
  const router = useRouter()
  const initialState = normalizeRouteState(route.query)
  const search = ref(initialState.q)
  const sort = ref<CatalogSort>(initialState.sort)
  const minPrice = ref(initialState.minPrice)
  const maxPrice = ref(initialState.maxPrice)
  const isPriceRangeValid = computed(() => isValidCatalogPriceRange(minPrice.value, maxPrice.value))
  const isActive = computed(() =>
    Boolean(search.value.trim() || sort.value) || minPrice.value !== undefined || maxPrice.value !== undefined,
  )
  const detailQuery = computed(() => {
    const query: CatalogQuery = {}
    const q = search.value.trim()

    if (q) query.q = q
    if (sort.value) query.sort = sort.value
    if (!isPriceRangeValid.value) return query

    if (minPrice.value !== undefined) query.minPrice = String(minPrice.value)
    if (maxPrice.value !== undefined) query.maxPrice = String(maxPrice.value)

    return query
  })

  let isSyncingRoute = false
  let isDisposed = false
  let lastOwnState: string | undefined
  let revision = 0
  let pendingReplace = Promise.resolve()

  watch(
    () => [route.query.q, route.query.sort, route.query.minPrice, route.query.maxPrice],
    () => {
      const routeState = normalizeRouteState(route.query)
      const key = stateKey(routeState)

      if (key === lastOwnState) {
        lastOwnState = undefined
        return
      }

      isSyncingRoute = true
      search.value = routeState.q
      sort.value = routeState.sort
      minPrice.value = routeState.minPrice
      maxPrice.value = routeState.maxPrice
      isSyncingRoute = false
    },
    { flush: 'sync' },
  )

  watch(
    [search, sort, minPrice, maxPrice],
    () => {
      if (isSyncingRoute) return

      const currentRevision = ++revision
      pendingReplace = pendingReplace
        .then(async () => {
          const canUpdateCatalogUrl = !isDisposed && currentRevision === revision && route.path === '/' && isPriceRangeValid.value
          if (!canUpdateCatalogUrl) return

          const nextState = {
            q: search.value.trim(),
            sort: sort.value,
            minPrice: minPrice.value,
            maxPrice: maxPrice.value,
          }
          const currentState = normalizeRouteState(route.query)
          if (stateKey(nextState) === stateKey(currentState)) return

          const query = {
            ...route.query,
            q: nextState.q || undefined,
            sort: nextState.sort || undefined,
            minPrice: nextState.minPrice?.toString(),
            maxPrice: nextState.maxPrice?.toString(),
          }

          lastOwnState = stateKey(nextState)
          await router.replace({ query })
        })
        .catch(() => {
          lastOwnState = undefined
          log?.warn(Catalog.UrlSyncFailed)
        })
    },
    { flush: 'sync' },
  )

  onScopeDispose(() => {
    isDisposed = true
    revision += 1
  })

  onBeforeRouteLeave(() => {
    isDisposed = true
    revision += 1
    return true
  })

  function clear() {
    log?.info(Catalog.FiltersCleared)
    search.value = ''
    sort.value = ''
    minPrice.value = undefined
    maxPrice.value = undefined
  }

  return { search, sort, minPrice, maxPrice, isPriceRangeValid, isActive, detailQuery, clear }
}
