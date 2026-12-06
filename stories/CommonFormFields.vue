<template>
  <div class="grid max-w-sm gap-4">
    <label class="grid gap-1.5" for="storybook-name">
      Nome ou profissão
      <CommonInput id="storybook-name" v-model="search" type="search" />
    </label>
    <label class="grid gap-1.5" for="storybook-price">
      Preço máximo
      <CommonInputNumber id="storybook-price" v-model.optional="price" :min="0" />
    </label>
    <label class="grid gap-1.5" for="storybook-sort">
      Ordenar por
      <CommonSelect
        id="storybook-sort"
        v-model="sort"
        :items="['Menor preço', 'Maior preço']"
        placeholder="Ordenar por preço"
      />
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const search = ref('')
const price = ref<number>()
const sort = ref<string>()
</script>
