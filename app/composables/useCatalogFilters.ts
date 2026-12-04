import { computed, onScopeDispose, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { getCatalogQuery } from '~/utils/catalog-query'
import type { catalogQueryKeys } from '~/utils/catalog-query'
import { catalogSortValues } from '#shared/catalog-sort'
import type { CatalogSort } from '#shared/types/employee'

function normalizeRouteState(query: ReturnType<typeof useRoute>['query']) {
  const parsed = getCatalogQuery(query)
  const sort = catalogSortValues.find(value => value === parsed.sort) ?? ''

  return { q: parsed.q ?? '', sort }
}

function stateKey(state: { q: string; sort: CatalogSort }) {
  return JSON.stringify([state.q, state.sort])
}

export function useCatalogFilters() {
  const route = useRoute()
  const router = useRouter()
  const initialState = normalizeRouteState(route.query)
  const search = ref(initialState.q)
  const sort = ref<CatalogSort>(initialState.sort)
  const isActive = computed(() => Boolean(search.value.trim()) || Boolean(sort.value))
  const detailQuery = computed(() => {
    const query: Partial<Record<typeof catalogQueryKeys[number], string>> = {}
    const q = search.value.trim()

    if (q) query.q = q
    if (sort.value) query.sort = sort.value

    return query
  })

  let isSyncingRoute = false
  let isDisposed = false
  let lastOwnState: string | undefined
  let revision = 0
  let pendingReplace = Promise.resolve()

  watch(
    () => [route.query.q, route.query.sort],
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
      isSyncingRoute = false
    },
    { flush: 'sync' },
  )

  watch(
    [search, sort],
    () => {
      if (isSyncingRoute) return

      const currentRevision = ++revision
      pendingReplace = pendingReplace
        .catch(() => undefined)
        .then(async () => {
          const canUpdateCatalogUrl = !isDisposed && currentRevision === revision && route.path === '/'
          if (!canUpdateCatalogUrl) return

          const nextState = {
            q: search.value.trim(),
            sort: sort.value,
          }
          const currentState = normalizeRouteState(route.query)
          if (stateKey(nextState) === stateKey(currentState)) return

          const query = { ...route.query }
          if (nextState.q) query.q = nextState.q
          else delete query.q
          if (nextState.sort) query.sort = nextState.sort
          else delete query.sort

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
  }

  return { search, sort, isActive, detailQuery, clear }
}
