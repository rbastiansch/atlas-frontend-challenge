<template>
  <section role="region" aria-label="Resultados da busca">
    <p v-if="total !== null" class="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
      {{ total }} profissionais encontrados
    </p>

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
      <CommonButton class="mt-3" @click="retryFirstPage">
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

    <div
      v-if="employees.length"
      class="mt-5 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
      aria-live="polite"
      :aria-busy="isLoading"
    >
      <CatalogEmployeeCard
        v-for="employee in employees"
        :key="employee.id"
        :employee="employee"
        :query="detailQuery"
      />
    </div>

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
      <CommonButton class="mt-2" @click="retryNextPage">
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
  setSentinel: (element: CatalogSentinelTarget) => void
  retryFirstPage: () => void
  retryNextPage: () => void
}>()

const showEmptyState = computed(() => !props.isLoading && !props.firstPageError && props.employees.length === 0)
</script>
