<template>
  <section role="region" aria-label="Resultados da busca">
    <div aria-live="polite" aria-atomic="true">
      <p v-if="total !== null" class="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
        {{ total }} profissionais encontrados
      </p>
    </div>

    <div class="mt-2 flex min-h-6 items-center">
      <p v-if="isLoading" class="text-sm text-slate-600" role="status">
        Carregando profissionais...
      </p>
    </div>

    <div
      v-if="firstPageError"
      class="mt-8 rounded-xl border border-divider bg-white p-5 text-ink"
      role="alert"
    >
      <p>Não foi possível carregar os profissionais.</p>
      <CommonButton data-test-id="catalog-retry-search" class="mt-3" @click="emit('retryFirstPage')">
        Tentar novamente
      </CommonButton>
    </div>

    <div v-if="showEmptyState" class="mt-8">
      <CommonEmpty
        title="Nenhum profissional encontrado"
        description="Tente buscar por outro nome ou profissão, ou ajuste os filtros."
        variant="naked"
      />
    </div>

    <ul
      v-if="employees.length || showSkeletons"
      role="list"
      aria-label="Profissionais"
      class="mt-5 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
      :aria-busy="isLoading || isLoadingNext"
    >
      <li v-for="(employee, index) in employees" :key="employee.id" class="min-w-0">
        <CatalogEmployeeCard
          class="h-full"
          :employee="employee"
          :query="detailQuery"
          :loading="index === 0 ? 'eager' : 'lazy'"
        />
      </li>
      <li
        v-for="placeholder in (showSkeletons ? skeletonCount : 0)"
        :key="`skeleton-${placeholder}`"
        aria-hidden="true"
        :data-test-id="`catalog-employee-skeleton-${placeholder}`"
        class="min-w-0"
      >
        <CatalogEmployeeSkeleton />
      </li>
    </ul>

    <div
      :ref="setSentinel"
      data-test-id="catalog-sentinel"
      class="h-px w-full"
      aria-hidden="true"
    />

    <p v-if="isLoadingNext" class="mt-5 text-center" role="status" aria-live="polite">
      Carregando mais profissionais...
    </p>
    <div v-if="paginationError" class="mt-5 text-center" role="alert">
      <p>Não foi possível carregar mais profissionais.</p>
      <CommonButton data-test-id="catalog-retry-pagination" class="mt-2" @click="emit('retryNextPage')">
        Tentar novamente
      </CommonButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CatalogQuery, CatalogSentinelTarget } from '~/types/catalog'
import { computed } from 'vue'
import type { Employee } from '#shared/types/employee'

const props = defineProps<{
  employees: Employee[]
  total: number | null
  isLoading: boolean
  isLoadingNext: boolean
  firstPageError: boolean
  paginationError: boolean
  detailQuery: CatalogQuery
}>()

const emit = defineEmits<{
  retryFirstPage: []
  retryNextPage: []
  sentinelChange: [element: CatalogSentinelTarget]
}>()

const showEmptyState = computed(() => !props.isLoading && !props.firstPageError && props.employees.length === 0)
const showSkeletons = computed(() => (props.isLoading && props.employees.length === 0) || props.isLoadingNext)
const skeletonCount = 12

function setSentinel(element: CatalogSentinelTarget) {
  emit('sentinelChange', element)
}
</script>
