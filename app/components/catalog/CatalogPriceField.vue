<template>
  <div class="grid min-w-0 gap-1.5">
    <label class="text-sm font-medium text-ink" :for="id">
      {{ label }}
    </label>
    <CommonInputNumber
      v-bind="$attrs"
      :id="id"
      v-model.optional="value"
      :min="0"
      :increment="false"
      :decrement="false"
      :format-options="priceFormat"
      :aria-invalid="Boolean(errorId)"
      :aria-describedby="errorId"
      class="w-full"
      :ui="{ base: 'min-h-11 rounded-lg bg-white px-3 text-base text-ink shadow-sm' }"
      :placeholder="placeholder"
    />
  </div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })

defineProps<{
  id: string
  label: string
  placeholder: string
  errorId?: string
}>()

const value = defineModel<number>()

const priceFormat: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
}
</script>
