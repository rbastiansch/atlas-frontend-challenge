<template>
  <main id="conteudo-principal" tabindex="-1" class="mx-auto w-full max-w-screen-xl px-4 py-8 text-ink sm:px-6 sm:py-10 lg:px-8">
    <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
      Perfil profissional
    </h1>

    <CommonButton
      :to="returnToResults"
      variant="link"
      class="mt-4 gap-2 px-0"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="employee-page__back-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="m15 18-6-6 6-6M9 12h12" />
      </svg>
      Voltar para os resultados
    </CommonButton>

    <EmployeeProfile
      v-if="employee"
      :employee="employee"
      class="mt-6"
    />
  </main>
</template>

<script setup lang="ts">
import { fetchEmployee } from '~/services/employees'
import { getCatalogQuery } from '~/utils/catalog-query'

definePageMeta({
  key: route => route.path,
})

const route = useRoute()
const id = String(route.params.id)
const { data: employee, error } = await useAsyncData(
  `employee:${id}`,
  () => fetchEmployee(id),
)

if (!employee.value) {
  const isNotFound = error.value?.statusCode === 404
  throw createError({
    statusCode: isNotFound ? 404 : 503,
    statusMessage: isNotFound ? 'Profissional não encontrado' : 'Não foi possível carregar o perfil',
    fatal: true,
  })
}

const { name, profession } = employee.value

useSeoMeta({
  title: `${name} — ${profession} | HireLocal`,
  description: `Conheça ${name}, profissional da área de ${profession}. Confira os serviços e o preço no HireLocal.`,
})

const returnToResults = computed(() => ({
  path: '/',
  query: getCatalogQuery(route.query),
}))
</script>

<style scoped>
.employee-page__back-icon {
  width: 20px;
  height: 20px;
}
</style>
