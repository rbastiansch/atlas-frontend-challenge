<template>
  <EmployeeCardFrame
    as="article"
    :with-action="Boolean($slots.action)"
    :aria-labelledby="`employee-${employee.id}-name`"
  >
    <div aria-hidden="true" class="flex">
      <CommonAvatar
        alt=""
        :src="employee.profile_img"
        :text="getInitials(employee.name)"
        :loading="loading"
        :width="80"
        :height="80"
        fit="cover"
        format="webp"
        size="3xl"
        class="size-14 sm:size-20"
      />
    </div>

    <div class="min-w-0 sm:mt-5">
      <h2
        :id="`employee-${employee.id}-name`"
        class="break-words text-lg font-bold leading-tight text-ink-strong sm:text-2xl"
      >
        {{ employee.name }}
      </h2>
      <p :id="`employee-${employee.id}-profession`" class="mt-1 break-words text-sm text-slate-600 sm:mt-2 sm:text-lg">
        {{ employee.profession }}
      </p>
    </div>

    <div class="col-span-2 w-full sm:mt-12">
      <CommonPrice :id="`employee-${employee.id}-price`" :price="employee.price" />
    </div>

    <div v-if="$slots.action" class="col-span-2 w-full sm:mt-auto flex justify-center">
      <slot name="action" :described-by="`employee-${employee.id}-profession employee-${employee.id}-price`" />
    </div>
  </EmployeeCardFrame>
</template>

<script setup lang="ts">
import { getInitials } from '~/utils/string'
import type { Employee } from '#shared/types/employee'

withDefaults(defineProps<{
  employee: Pick<Employee, 'id' | 'name' | 'profession' | 'profile_img' | 'price'>
  loading?: 'eager' | 'lazy'
}>(), {
  loading: 'eager',
})

defineSlots<{
  action?: (props: { describedBy: string }) => void
}>()
</script>
