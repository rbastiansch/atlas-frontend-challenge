<template>
  <CatalogResults
    :employees="employees"
    :total="total"
    :is-loading="isLoading"
    :is-loading-next="isLoadingNext"
    :first-page-error="firstPageError"
    :pagination-error="paginationError"
    :detail-query="detailQuery"
    :set-sentinel="setSentinel"
    :retry-first-page="retryFirstPage"
    :retry-next-page="retryNextPage"
  />
</template>

<script setup lang="ts">
import { toRefs } from 'vue'
import { useCatalogEmployees } from '~/composables/useCatalogEmployees'
import type { CatalogQuery } from '~/types/catalog'
import type { CatalogSort } from '#shared/types/employee'

const props = defineProps<{
  search: string
  sort: CatalogSort
  minPrice?: number
  maxPrice?: number
  detailQuery: CatalogQuery
}>()

const { search, sort, minPrice, maxPrice } = toRefs(props)
const {
  employees,
  total,
  isLoading,
  isLoadingNext,
  firstPageError,
  paginationError,
  setSentinel,
  retryFirstPage,
  retryNextPage,
} = useCatalogEmployees({ search, sort, minPrice, maxPrice })
</script>
