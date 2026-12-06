<template>
  <UBadge
    v-bind="mergeProps({
      as: 'p',
      variant: 'soft',
      class: 'block rounded-lg bg-sky-100 px-4 py-3 text-center text-base font-semibold text-primary',
    }, $attrs)"
  >
    <template #default="slotProps">
      <slot v-bind="slotProps">{{ formattedPrice }} por visita</slot>
    </template>
    <template v-if="$slots.leading" #leading="slotProps">
      <slot name="leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots.trailing" #trailing="slotProps">
      <slot name="trailing" v-bind="slotProps" />
    </template>
  </UBadge>
</template>

<script setup lang="ts">
import { computed, mergeProps } from 'vue'
import type { BadgeSlots } from '@nuxt/ui'

defineOptions({ inheritAttrs: false })
defineSlots<BadgeSlots>()

const props = defineProps<{
  price: number
}>()

const formattedPrice = computed(() => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(props.price))
</script>
