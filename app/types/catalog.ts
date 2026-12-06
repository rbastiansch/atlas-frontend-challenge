import type { ComponentPublicInstance, Ref } from 'vue'
import type { CatalogSort } from '#shared/types/employee'

export type CatalogSentinelTarget = Element | ComponentPublicInstance | null

export type CatalogQuery = {
  q?: string
  sort?: string
  minPrice?: string
  maxPrice?: string
}

export type CatalogFilterRefs = {
  search: Ref<string>
  sort: Ref<CatalogSort>
  minPrice: Ref<number | undefined>
  maxPrice: Ref<number | undefined>
}
