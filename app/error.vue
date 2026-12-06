<template>
  <main class="grid min-h-screen place-items-center bg-canvas px-4 py-10 text-ink">
    <CommonCard class="error-page__card w-full text-center">
      <p class="text-sm font-semibold text-primary">
        {{ error.statusCode }}
      </p>
      <h1 class="mt-2 text-2xl font-bold">
        {{ isNotFound ? 'Página não encontrada' : 'Algo deu errado' }}
      </h1>
      <p class="mb-6 mt-3 text-slate-600">
        {{ isNotFound ? 'O perfil ou a página que você procura não está disponível.' : 'Volte para a busca e tente novamente.' }}
      </p>
      <CommonButton @click="clearError({ redirect: '/' })">
        Voltar para a busca
      </CommonButton>
    </CommonCard>
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const isNotFound = computed(() => error.statusCode === 404)

useSeoMeta({
  title: () => isNotFound.value ? 'Página não encontrada | HireLocal' : 'Algo deu errado | HireLocal',
  description: () => isNotFound.value
    ? 'A página solicitada não está disponível. Volte ao catálogo de profissionais do HireLocal.'
    : 'Ocorreu um erro ao carregar a página. Volte ao catálogo de profissionais do HireLocal e tente novamente.',
  robots: 'noindex',
})
</script>

<style scoped>
.error-page__card {
  max-width: 448px;
}
</style>
