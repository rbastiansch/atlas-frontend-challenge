<template>
  <CommonCard
    as="article"
    class="catalog-worker-card flex flex-col items-center !px-5 !pb-5 !pt-12 text-center border-b-primary sm:!pt-14"
    :aria-labelledby="`worker-${worker.id}-name`"
  >
    <CommonAvatar aria-hidden="true" :text="worker.initials" size="3xl" class="catalog-worker-card__avatar" />

    <div class="mt-5">
      <h2
        :id="`worker-${worker.id}-name`"
        class="text-xl font-bold leading-tight text-ink-strong sm:text-2xl"
      >
        {{ worker.name }}
      </h2>
      <p class="mt-2 text-base text-slate-600 sm:text-lg">
        {{ worker.profession }}
      </p>
    </div>

    <div class="mt-12 w-full">
      <CommonPrice :price="worker.price" />
    </div>

    <CommonButton
      :to="profileTo"
      variant="link"
      class="!mt-auto !gap-2 !px-4 !pt-6 font-semibold"
      :aria-label="`Ver perfil de ${worker.name}`"
    >
      Ver perfil
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" class="catalog-worker-card__link-icon" stroke="currentColor" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.5 10h12m-5-5 5 5-5 5" />
      </svg>
    </CommonButton>
  </CommonCard>
</template>

<script setup lang="ts">
import type { Worker } from '~/types/worker'

const props = defineProps<{
  worker: Worker
  query: Record<string, string>
}>()

const profileTo = computed(() => ({
  path: `/worker/${props.worker.id}`,
  query: props.query,
}))
</script>

<style scoped>
.catalog-worker-card {
  min-height: 430px;
  border-bottom-width: 5px;
}

.catalog-worker-card__avatar {
  width: 80px;
  height: 80px;
}

.catalog-worker-card__link-icon {
  width: 20px;
  height: 20px;
}

@media (min-width: 640px) {
  .catalog-worker-card {
    min-height: 450px;
  }
}
</style>
