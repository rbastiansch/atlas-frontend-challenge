<template>
  <EmployeeCard :employee="employee" :loading="loading">
    <template #action="{ describedBy }">
      <CommonButton
        :to="profileTo"
        variant="link"
        class="min-h-11 !justify-start !gap-2 !px-0 !pt-0 font-semibold w-auto sm:!justify-center sm:!px-4 sm:!pt-6"
        :aria-label="`Ver perfil de ${employee.name}`"
        :aria-describedby="describedBy"
      >
        Ver perfil
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" class="catalog-employee-card__link-icon" stroke="currentColor" stroke-width="1.8">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.5 10h12m-5-5 5 5-5 5" />
        </svg>
      </CommonButton>
    </template>
  </EmployeeCard>
</template>

<script setup lang="ts">
import type { CatalogQuery } from '~/types/catalog'
import type { Employee } from '#shared/types/employee'

const props = defineProps<{
  employee: Employee
  query: CatalogQuery
  loading: 'eager' | 'lazy'
}>()

const profileTo = computed(() => ({
  path: `/employee/${props.employee.id}`,
  query: props.query,
}))
</script>

<style scoped>
.catalog-employee-card__link-icon {
  width: 20px;
  height: 20px;
}
</style>
