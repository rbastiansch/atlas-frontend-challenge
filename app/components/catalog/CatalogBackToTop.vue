<template>
  <CommonButton
    v-if="isVisible"
    type="button"
    icon="i-lucide-arrow-up"
    aria-label="Voltar ao início do catálogo"
    class="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-50 size-11 rounded-full p-0 shadow-md sm:right-6 sm:bottom-6"
    @click="$emit('activate')"
  />
</template>

<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core'

defineEmits<{
  activate: []
}>()

const { y } = useWindowScroll()
const isVisible = computed(() => y.value > 500)
</script>
