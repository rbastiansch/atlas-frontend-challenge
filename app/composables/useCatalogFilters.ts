import { computed, onScopeDispose, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { LocationQuery } from 'vue-router'
import { getCatalogQuery } from '~/utils/catalog-query'
import type { CatalogQuery } from '~/types/catalog'
import { isValidCatalogPriceRange, parseCatalogPrice } from '#shared/catalog-price'
import { catalogSortValues } from '#shared/catalog-sort'
import type { CatalogSort } from '#shared/types/employee'

function normalizeRouteState(query: LocationQuery) {
  const parsed = getCatalogQuery(query)
  const sort = catalogSortValues.find(value => value === parsed.sort) ?? ''

  return {
    q: parsed.q ?? '',
    sort,
    minPrice: parseCatalogPrice(parsed.minPrice),
    maxPrice: parseCatalogPrice(parsed.maxPrice),
  }
}

function stateKey(state: ReturnType<typeof normalizeRouteState>) {
  return JSON.stringify([state.q, state.sort, state.minPrice, state.maxPrice])
}

export function useCatalogFilters() {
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
    if (isPriceRangeValid.value) {
      if (minPrice.value !== undefined) query.minPrice = String(minPrice.value)
      if (maxPrice.value !== undefined) query.maxPrice = String(maxPrice.value)
    }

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
        .catch(() => undefined)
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

          const query = { ...route.query }
          if (nextState.q) query.q = nextState.q
          else delete query.q
          if (nextState.sort) query.sort = nextState.sort
          else delete query.sort
          if (nextState.minPrice !== undefined) query.minPrice = String(nextState.minPrice)
          else delete query.minPrice
          if (nextState.maxPrice !== undefined) query.maxPrice = String(nextState.maxPrice)
          else delete query.maxPrice

          lastOwnState = stateKey(nextState)
          await router.replace({ query })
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
    search.value = ''
    sort.value = ''
    minPrice.value = undefined
    maxPrice.value = undefined
  }

  return { search, sort, minPrice, maxPrice, isPriceRangeValid, isActive, detailQuery, clear }
}
