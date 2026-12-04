<script lang="ts" setup>
import { computed } from 'vue';

import { cn } from '@vben/utils';

interface Props {
  actionAlign?: 'left' | 'right';
  className?: string;
  description?: string;
  title?: string;
}

defineOptions({
  name: 'CardTitle',
});

const props = withDefaults(defineProps<Props>(), {
  title: '标题',
  description: '',
  className: '',
  actionAlign: 'left',
});

const actionClass = computed(() => {
  return props.actionAlign === 'right' ? 'justify-end' : 'justify-start';
});
</script>

<template>
  <div :class="cn('flex flex-col', className)">
    <div class="flex items-center">
      <slot name="title">
        <div v-if="title" class="gap-1 text-[1rem] font-bold">
          {{ title }}
        </div>
      </slot>
      <div
        :class="cn('flex flex-1 flex-row pl-2', actionClass)"
        v-if="$slots.actions"
      >
        <div class="flex space-x-4">
          <slot name="actions"></slot>
        </div>
      </div>
    </div>
    <slot name="description">
      <div v-if="description" class="mt-2 text-sm text-gray-600">
        {{ description }}
      </div>
    </slot>
  </div>
</template>
