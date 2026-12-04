<script lang="ts" setup>
import type { ModalProgressProps } from './modal-progress';

import { computed } from 'vue';

import { CircleCheckBig, CircleX } from '@vben-core/icons';

const props = withDefaults(defineProps<ModalProgressProps>(), {
  fileName: '',
  percent: 0,
  status: 'active',
});

const barClass = computed(
  () =>
    ({
      active: 'bg-primary',
      exception: 'bg-destructive',
      success: 'bg-emerald-500',
    })[props.status],
);

const percentClass = computed(
  () =>
    ({
      active: 'text-muted-foreground',
      exception: 'text-destructive',
      success: 'text-emerald-500',
    })[props.status],
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-3">
      <span class="truncate text-sm">{{ fileName }}</span>
      <span
        class="flex shrink-0 items-center gap-1 text-xs"
        :class="percentClass"
      >
        <CircleCheckBig v-if="status === 'success'" class="size-3.5" />
        <CircleX v-else-if="status === 'exception'" class="size-3.5" />
        {{ percent }}%
      </span>
    </div>
    <div class="relative h-2 w-full overflow-hidden rounded-full bg-primary/20">
      <div
        class="h-full rounded-full transition-[width] duration-300 ease-out"
        :class="barClass"
        :style="{ width: `${percent}%` }"
      ></div>
    </div>
  </div>
</template>
