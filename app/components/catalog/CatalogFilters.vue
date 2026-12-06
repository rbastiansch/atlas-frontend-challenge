<template>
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
    <div class="grid grid-cols-2 gap-3">
      <div class="grid min-w-0 gap-1.5">
        <label class="text-sm font-medium text-ink" for="catalog-min-price">
          Preço mínimo
        </label>
        <CommonInputNumber
          id="catalog-min-price"
          v-model.optional="minPrice"
          :min="0"
          :increment="false"
          :decrement="false"
          :format-options="priceFormat"
          :aria-invalid="!isPriceRangeValid"
          :aria-describedby="isPriceRangeValid ? undefined : 'catalog-price-error'"
          class="w-full"
          :ui="{ base: 'min-h-11 rounded-lg bg-white px-3 text-base text-ink shadow-sm' }"
          placeholder="Sem mínimo"
        />
      </div>
      <div class="grid min-w-0 gap-1.5">
        <label class="text-sm font-medium text-ink" for="catalog-max-price">
          Preço máximo
        </label>
        <CommonInputNumber
          id="catalog-max-price"
          v-model.optional="maxPrice"
          :min="0"
          :increment="false"
          :decrement="false"
          :format-options="priceFormat"
          :aria-invalid="!isPriceRangeValid"
          :aria-describedby="isPriceRangeValid ? undefined : 'catalog-price-error'"
          class="w-full"
          :ui="{ base: 'min-h-11 rounded-lg bg-white px-3 text-base text-ink shadow-sm' }"
          placeholder="Sem máximo"
        />
      </div>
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
    <p v-if="!isPriceRangeValid" id="catalog-price-error" class="text-sm text-error sm:col-span-3" role="alert">
      O preço mínimo deve ser menor ou igual ao máximo.
    </p>
  </form>

  <div v-if="isActive" class="mt-3 flex min-h-11 items-center justify-end gap-3">
    <CommonButton
      data-test-id="catalog-clear-filters"
      variant="link"
      class="!px-0 !py-0 text-sm"
      @click="emit('clear')"
    >
      Limpar filtros
    </CommonButton>
  </div>
</template>

<script setup lang="ts">
import type { CatalogSort } from '#shared/types/employee'

defineProps<{ isActive: boolean; isPriceRangeValid: boolean }>()

const search = defineModel<string>('search', { required: true })
const sort = defineModel<CatalogSort>('sort', { required: true })
const minPrice = defineModel<number>('minPrice')
const maxPrice = defineModel<number>('maxPrice')
const priceFormat: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
}
const emit = defineEmits<{ clear: [] }>()

const sortOptions = [
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
]
</script>

<style scoped>
@media (min-width: 768px) {
  .catalog__filters {
    grid-template-columns: minmax(0, 1fr) minmax(240px, 320px) minmax(160px, 240px);
  }
}
</style>
