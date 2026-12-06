<template>
  <div class="employee-profile grid gap-5 lg:gap-6">
    <CommonCard
      as="article"
      class="employee-profile__summary flex flex-col justify-between border-b-primary p-6 sm:p-8"
    >
      <div class="flex flex-1 flex-col items-center justify-center text-center">
        <CommonAvatar
          aria-hidden="true"
          alt=""
          :src="employee.profile_img"
          :text="getInitials(employee.name)"
          loading="eager"
          :width="80"
          :height="80"
          fit="cover"
          format="webp"
          size="3xl"
          class="employee-profile__avatar"
        />
        <h2 class="mt-6 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {{ employee.name }}
        </h2>
        <p class="mt-2 text-lg text-slate-600">
          {{ employee.profession }}
        </p>
      </div>

      <CommonPrice :price="employee.price" />
    </CommonCard>

    <CommonCard
      as="article"
      class="p-6 sm:p-8"
    >
      <section aria-labelledby="about-employee-heading">
        <h2
          id="about-employee-heading"
          class="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          Sobre
        </h2>
        <p class="mt-4 text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
          {{ employee.description }}
        </p>
      </section>

      <section
        class="mt-8 border-t border-slate-200 pt-7"
        aria-labelledby="services-heading"
      >
        <h2
          id="services-heading"
          class="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          Serviços
        </h2>
        <ul class="mt-4 divide-y divide-slate-200">
          <li
            v-for="service in employee.services"
            :key="service"
            class="py-3 text-base leading-6 text-slate-700 first:pt-0 last:pb-0 sm:text-lg"
          >
            {{ service }}
          </li>
        </ul>
      </section>
    </CommonCard>
  </div>
</template>

<script setup lang="ts">
import { getInitials } from '~/utils/string'
import type { Employee } from '#shared/types/employee'

defineProps<{
  employee: Employee
}>()
</script>

<style scoped>
.employee-profile__avatar {
  width: 80px;
  height: 80px;
}

.employee-profile__summary {
  min-height: 384px;
  border-bottom-width: 4px;
}

@media (min-width: 640px) {
  .employee-profile__summary {
    min-height: 432px;
  }
}

@media (min-width: 1024px) {
  .employee-profile {
    grid-template-columns: minmax(304px, 0.82fr) minmax(0, 1.5fr);
  }
}
</style>
