<template>
  <CommonCard
    as="article"
    class="catalog-employee-card flex flex-col items-center !px-5 !pb-5 !pt-12 text-center border-b-primary sm:!pt-14"
    :aria-labelledby="`employee-${employee.id}-name`"
  >
    <CommonAvatar
      aria-hidden="true"
      alt=""
      :src="employee.profile_img"
      :text="getInitials(employee.name)"
      :loading="loading"
      :width="80"
      :height="80"
      fit="cover"
      format="webp"
      size="3xl"
      class="catalog-employee-card__avatar"
    />

    <div class="mt-5">
      <h2
        :id="`employee-${employee.id}-name`"
        class="text-xl font-bold leading-tight text-ink-strong sm:text-2xl"
      >
        {{ employee.name }}
      </h2>
      <p class="mt-2 text-base text-slate-600 sm:text-lg">
        {{ employee.profession }}
      </p>
    </div>

    <div class="mt-12 w-full">
      <CommonPrice :price="employee.price" />
    </div>

    <CommonButton
      :to="profileTo"
      variant="link"
      class="!mt-auto !gap-2 !px-4 !pt-6 font-semibold"
      :aria-label="`Ver perfil de ${employee.name}`"
    >
      Ver perfil
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" class="catalog-employee-card__link-icon" stroke="currentColor" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.5 10h12m-5-5 5 5-5 5" />
      </svg>
    </CommonButton>
  </CommonCard>
</template>

<script setup lang="ts">
import type { CatalogQuery } from '~/types/catalog'
import { getInitials } from '~/utils/string'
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
.catalog-employee-card {
  min-height: 430px;
  border-bottom-width: 5px;
}

.catalog-employee-card__avatar {
  width: 80px;
  height: 80px;
}

.catalog-employee-card__link-icon {
  width: 20px;
  height: 20px;
}

@media (min-width: 640px) {
  .catalog-employee-card {
    min-height: 450px;
  }
}
</style>
