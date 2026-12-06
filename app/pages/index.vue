<template>
  <main id="conteudo-principal" tabindex="-1" class="mx-auto w-full max-w-screen-2xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
    <section aria-labelledby="catalog-title">
      <div class="catalog__content mx-auto">
        <h1 id="catalog-title" class="text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
          Profissionais perto de você
        </h1>
        <CatalogFilters
          v-model:search="search"
          v-model:sort="sort"
          v-model:min-price="minPrice"
          v-model:max-price="maxPrice"
          :is-price-range-valid="isPriceRangeValid"
          :is-active="isActive"
          @clear="clear"
        />

        <CatalogListing
          :search="search"
          :sort="sort"
          :min-price="minPrice"
          :max-price="maxPrice"
          :detail-query="detailQuery"
        />
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { useCatalogFilters } from '~/composables/useCatalogFilters'
useSeoMeta({
  title: 'Catálogo de profissionais | HireLocal',
  description: 'Encontre profissionais perto de você. Busque por nome ou profissão, filtre por preço e confira os serviços de cada profissional.',
})

const { search, sort, minPrice, maxPrice, isPriceRangeValid, isActive, detailQuery, clear } = useCatalogFilters()
</script>

<style scoped>
.catalog__content {
  max-width: 1280px;
}
</style>
