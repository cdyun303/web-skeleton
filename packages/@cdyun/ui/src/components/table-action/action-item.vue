<script setup lang="ts">
import type { Component } from 'vue';

import type { ActionItem, BtnType, PresetColors } from './types';

import { computed, h, ref } from 'vue';

import { useSimpleLocale } from '@vben-core/composables';
import {
  CircleAlert,
  CircleCheckBig,
  CircleHelp,
  CircleX,
  Info,
} from '@vben-core/icons';
import { usePreferences } from '@vben-core/preferences';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  VbenButton,
  VbenIcon,
  VbenRenderContent,
} from '@vben-core/shadcn-ui';
import { cn } from '@vben-core/shared/utils';

import { getBtnClassWithColor, getBtnVariant } from './util';

const props = defineProps<{
  action: ActionItem;
  btnDefaultClass: string;
  btnType: BtnType;
  btnColor: PresetColors;
}>();

const { $t } = useSimpleLocale();
const open = ref(false);

const buttonClass = computed(() =>
  cn(
    props.btnDefaultClass,
    getBtnClassWithColor(
      props.action.color ?? props.btnColor,
      props.action.type ?? props.btnType,
    ),
    props.action.class,
  ),
);

// 按钮样式类型
const variant = computed(() =>
  getBtnVariant(props.action.type ?? props.btnType),
);

function onClick() {
  if (props.action.disabled || props.action.loading) return;
  props.action.onClick?.();
}

function onConfirm() {
  open.value = false;
  const pc = props.action.popConfirm || props.action.alertConfirm;
  if (pc?.confirm) {
    pc.confirm();
  } else {
    props.action.onClick?.();
  }
}

function onCancel() {
  open.value = false;
}

const { globalEscapeShortcutKey } = usePreferences();
function onEscapeKeyDown(e: KeyboardEvent) {
  if (!globalEscapeShortcutKey.value) {
    e.preventDefault();
  }
}
const getIconRender = computed(() => {
  let iconRender: Component | null = null;
  const alertEle = props.action.alertConfirm;
  if (!alertEle) {
    return iconRender;
  }
  if (alertEle.icon) {
    if (typeof alertEle.icon === 'string') {
      switch (alertEle.icon) {
        case 'error': {
          iconRender = h(CircleX, {
            style: { color: 'hsl(var(--destructive))' },
          });
          break;
        }
        case 'info': {
          iconRender = h(Info, { style: { color: 'hsl(var(--info))' } });
          break;
        }
        case 'question': {
          iconRender = CircleHelp;
          break;
        }
        case 'success': {
          iconRender = h(CircleCheckBig, {
            style: { color: 'hsl(var(--success))' },
          });
          break;
        }
        case 'warning': {
          iconRender = h(CircleAlert, {
            style: { color: 'hsl(var(--warning))' },
          });
          break;
        }
        default: {
          iconRender = null;
          break;
        }
      }
    }
  } else {
    iconRender = alertEle?.icon ?? null;
  }
  return iconRender;
});
const getFooterClass = computed(() => {
  let className: string = 'flex w-full justify-around md:justify-end md:gap-4';
  const alertEle = props.action.alertConfirm;
  if (
    alertEle &&
    alertEle.buttonAlign &&
    typeof alertEle.buttonAlign === 'string'
  ) {
    switch (alertEle.buttonAlign) {
      case 'start': {
        className = 'flex justify-around md:justify-start md:gap-4 w-full';
        break;
      }
      case 'center': {
        className = 'flex justify-around md:justify-center md:gap-4 w-full';
        break;
      }
      case 'end': {
        className = 'flex justify-around md:justify-end md:gap-4 w-full';
        break;
      }
      default: {
        break;
      }
    }
  }
  return className;
});
</script>

<template>
  <!-- 气泡确认 -->
  <Popover v-if="action.popConfirm" v-model:open="open">
    <PopoverTrigger as-child>
      <VbenButton
        :class="buttonClass"
        :disabled="action.disabled"
        :loading="action.loading"
        :variant="variant"
      >
        <VbenIcon :icon="action.icon" v-if="action.icon" class="size-4" />
        <span v-if="action.text">{{ action.text }}</span>
      </VbenButton>
    </PopoverTrigger>
    <PopoverContent class="z-popup w-60" side="top">
      <div class="text-foreground mb-3 text-sm">
        {{ action.popConfirm.title ?? $t('confirmTitle') }}
      </div>
      <div class="flex justify-end gap-2">
        <VbenButton size="default" variant="outline" @click="onCancel">
          {{ action.popConfirm.cancelText ?? $t('cancel') }}
        </VbenButton>
        <VbenButton variant="default" size="default" @click="onConfirm">
          {{ action.popConfirm.okText ?? $t('confirm') }}
        </VbenButton>
      </div>
    </PopoverContent>
  </Popover>
  <!-- Alert确认 -->
  <AlertDialog
    v-else-if="action.alertConfirm"
    :modal="false"
    v-model:open="open"
  >
    <AlertDialogTrigger as-child>
      <VbenButton
        :class="buttonClass"
        :disabled="action.disabled"
        :loading="action.loading"
        :variant="variant"
      >
        <VbenIcon :icon="action.icon" v-if="action.icon" class="size-4" />
        <span v-if="action.text">{{ action.text }}</span>
      </VbenButton>
    </AlertDialogTrigger>
    <AlertDialogContent
      :open="open"
      :centered="true"
      @escape-key-down="onEscapeKeyDown($event)"
      @closed="onCancel"
      @close="onCancel"
    >
      <AlertDialogHeader>
        <AlertDialogTitle>
          <div class="md:flex items-center">
            <component :is="getIconRender" class="mr-2" />
            <span class="flex-autotext-gray-700">{{
              action.alertConfirm.title ?? $t('Tips')
            }}</span>
          </div>
        </AlertDialogTitle>
        <AlertDialogDescription>
          <div class="pb-4 pt-1">
            <VbenRenderContent
              :content="action.alertConfirm.content"
              render-br
            />
          </div>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <div :class="getFooterClass">
          <VbenButton size="default" variant="outline" @click="onCancel">
            {{ action.alertConfirm.cancelText ?? $t('cancel') }}
          </VbenButton>
          <VbenButton variant="default" size="default" @click="onConfirm">
            {{ action.alertConfirm.okText ?? $t('confirm') }}
          </VbenButton>
        </div>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>

  <!-- 普通按钮 -->
  <VbenButton
    v-else
    :class="buttonClass"
    :disabled="action.disabled"
    :loading="action.loading"
    :variant="variant"
    @click="onClick"
  >
    <VbenIcon :icon="action.icon" v-if="action.icon" class="size-4" />
    <span v-if="action.text">{{ action.text }}</span>
  </VbenButton>
</template>
