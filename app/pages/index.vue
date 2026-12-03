<template>
  <main class="mx-auto w-full max-w-screen-2xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
    <section aria-labelledby="catalog-title">
      <div class="catalog__content mx-auto">
        <h1 id="catalog-title" class="text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
          Profissionais perto de você
        </h1>
        <p class="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
          {{ workers.length }} profissionais encontrados
        </p>

        <form
          class="catalog__filters mt-7 grid grid-cols-1 items-end gap-3 sm:gap-4"
          role="search"
          aria-label="Buscar profissionais"
          @submit.prevent
        >
          <div class="grid gap-1.5">
            <label class="text-sm font-medium text-ink" for="catalog-search">
              Buscar por nome ou profissão
            </label>
            <CommonInput
              id="catalog-search"
              v-model="search"
              class="w-full"
              :ui="{ base: 'min-h-11 rounded-lg bg-white px-3 text-base text-ink shadow-sm placeholder:text-slate-500' }"
              placeholder="Ex.: Ana Ribeiro ou eletricista"
              type="search"
              autocomplete="off"
            />
          </div>
          <div class="grid gap-1.5">
            <label class="text-sm font-medium text-ink" for="catalog-sort">
              Ordenar por
            </label>
            <CommonSelect
              id="catalog-sort"
              v-model="sort"
              class="min-h-11 w-full rounded-lg bg-white ps-3 text-base text-ink shadow-sm"
              :ui="{ trailing: 'pe-3', trailingIcon: 'text-ink', placeholder: 'text-ink' }"
              :items="sortOptions"
              placeholder="Ordenar por preço"
            />
          </div>
        </form>

        <div class="catalog__actions mt-3">
          <CommonButton
            v-if="isActive"
            variant="link"
            class="!px-0 !py-0 text-sm"
            @click="clear"
          >
            Limpar filtros
          </CommonButton>
        </div>

        <div
          class="mt-5 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
          aria-live="polite"
        >
          <CatalogWorkerCard
            v-for="worker in visibleWorkers"
            :key="worker.id"
            :worker="worker"
            :query="detailQuery"
          />
        </div>

        <div
          ref="sentinel"
          class="h-px w-full"
          aria-hidden="true"
        />
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { workers } from '~/data/workers'
import { useCatalogFilters } from '~/composables/useCatalogFilters'

const BATCH_SIZE = 12
const { search, sort, isActive, detailQuery, clear } = useCatalogFilters()
const displayedCount = ref(BATCH_SIZE)
const sentinel = ref<HTMLElement | null>(null)
const visibleWorkers = computed(() => workers.slice(0, displayedCount.value))
const sortOptions = [
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
]

let observer: IntersectionObserver | undefined

onMounted(() => {
  if (workers.length <= displayedCount.value || !sentinel.value || !('IntersectionObserver' in window)) return

  observer = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return

    displayedCount.value = Math.min(displayedCount.value + BATCH_SIZE, workers.length)
    observer?.disconnect()
    observer = undefined
  }, { rootMargin: '0px 0px 240px 0px' })

  observer.observe(sentinel.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.catalog__content {
  max-width: 1280px;
}

.catalog__actions {
  min-height: 24px;
}

@media (min-width: 640px) {
  .catalog__filters {
    grid-template-columns: minmax(0, 1fr) minmax(220px, 280px);
  }
}
</style>
