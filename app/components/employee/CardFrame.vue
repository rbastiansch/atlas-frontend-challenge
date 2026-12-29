<template>
  <CommonCard
    :class="{ 'sm:min-h-[450px]': withAction }"
    class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b-[5px] border-b-primary !p-4 text-left sm:flex sm:flex-col sm:items-center sm:gap-0 sm:!px-5 sm:!pb-5 sm:!pt-14 sm:text-center"
  >
    <slot />
  </CommonCard>
</template>

<script setup lang="ts">
defineProps<{ withAction?: boolean }>()
</script>
