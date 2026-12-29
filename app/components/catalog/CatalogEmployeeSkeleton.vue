<template>
  <EmployeeCardFrame with-action class="h-full motion-reduce:[&_*]:animate-none">
    <CommonSkeleton class="size-14 rounded-full sm:size-20" />
    <div class="min-w-0 sm:mt-5 sm:flex sm:flex-col sm:items-center">
      <CommonSkeleton class="h-7 w-40 max-w-full sm:h-8" />
      <CommonSkeleton class="mt-2 h-5 w-24 sm:h-6" />
    </div>
    <CommonSkeleton class="col-span-2 h-12 w-32 sm:mt-12 sm:w-full" />
    <CommonSkeleton class="col-span-2 h-11 w-24 sm:mb-2 sm:mt-auto sm:h-6" />
  </EmployeeCardFrame>
</template>
