<template>
  <UApp :locale="pt_br">
    <div class="min-h-screen bg-canvas text-ink">
      <NuxtRouteAnnouncer />
      <a
        href="#conteudo-principal"
        class="sr-only z-50 rounded bg-white px-4 py-2 text-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Ir para o conteúdo principal
      </a>
      <header class="border-b border-divider bg-white">
        <div class="mx-auto flex max-w-screen-2xl items-center px-4 py-4 sm:px-6 lg:px-8">
          <NuxtLink to="/" class="inline-flex items-center gap-2 rounded text-xl font-bold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="app-header__icon">
              <path stroke-linecap="round" stroke-linejoin="round" d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9" />
            </svg>
            HireLocal
          </NuxtLink>
        </div>
      </header>
      <NuxtPage />
    </div>
  </UApp>
</template>

<script setup lang="ts">
import { pt_br } from '@nuxt/ui/locale'
</script>

<style scoped>
.app-header__icon {
  width: 24px;
  height: 24px;
}
</style>


