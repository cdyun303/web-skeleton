<script setup lang="ts">
import type { Component } from 'vue';

import type { ActionItem, PresetColors } from './types';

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
  DropdownMenuItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
  VbenButton,
  VbenIcon,
  VbenRenderContent,
} from '@vben-core/shadcn-ui';
import { cn } from '@vben-core/shared/utils';

import { getColor } from './util';

const props = defineProps<{ action: ActionItem; btnColor?: PresetColors }>();
const emit = defineEmits<{ confirm: [] }>();
const { $t } = useSimpleLocale();
const open = ref(false);

const itemClass = computed(() => {
  let className: string = '';
  const obj = getColor(props.action.color ?? props?.btnColor);
  if (obj) {
    className = obj.text;
  }

  return cn('cursor-pointer gap-2', `${className}`, 'focus:text-inhert');
});

/**
 * 阻止 reka-ui 事件的默认行为，用于：
 * - @select：阻止点击菜单项后自动关闭菜单，以便弹出气泡确认框；
 * - @open-auto-focus：阻止弹层抢占焦点（避免与菜单的焦点陷阱冲突）；
 * - @focus-outside：阻止因菜单夺回焦点而被误判为「焦点移出」从而关闭弹层。
 */
function preventDefault(event: Event) {
  event.preventDefault();
}

function onClick() {
  if (props.action.disabled) return;
  props.action.onClick?.();
}

function onConfirm() {
  open.value = false;
  const pc = props.action.popConfirm;
  if (pc?.confirm) {
    pc.confirm();
  } else {
    props.action.onClick?.();
  }
  // 确认后关闭整个下拉菜单
  emit('confirm');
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
  <!--
    气泡确认：菜单项同时作为 Popover 触发器。
    通过双重 as-child（DropdownMenuItem + PopoverTrigger 均合并到同一个叶子元素），
    使该元素既是菜单项又是弹层触发器；@select 阻止点击后菜单自动关闭。
  -->
  <Popover v-if="action.popConfirm" v-model:open="open">
    <PopoverTrigger as-child>
      <DropdownMenuItem
        as-child
        :class="itemClass"
        :disabled="action.disabled"
        @select="preventDefault"
      >
        <div>
          <div class="w-4">
            <VbenIcon v-if="action.icon" :icon="action.icon" class="size-4" />
          </div>
          <span v-if="action.text">{{ action.text }}</span>
        </div>
      </DropdownMenuItem>
    </PopoverTrigger>
    <PopoverContent
      class="z-popup w-60"
      side="left"
      @focus-outside="preventDefault"
      @open-auto-focus="preventDefault"
    >
      <div class="text-foreground mb-3 text-sm">
        {{ action.popConfirm.title ?? $t('confirmTitle') }}
      </div>
      <div class="flex justify-end gap-2">
        <VbenButton size="sm" variant="outline" @click="onCancel">
          {{ action.popConfirm.cancelText ?? $t('cancel') }}
        </VbenButton>
        <VbenButton size="sm" @click="onConfirm">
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
      <DropdownMenuItem
        as-child
        :class="itemClass"
        :disabled="action.disabled"
        @select="preventDefault"
      >
        <div>
          <div class="w-4">
            <VbenIcon v-if="action.icon" :icon="action.icon" class="size-4" />
          </div>
          <span v-if="action.text">{{ action.text }}</span>
        </div>
      </DropdownMenuItem>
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

  <!-- 普通下拉项 -->
  <DropdownMenuItem
    v-else
    :class="itemClass"
    :disabled="action.disabled"
    @click="onClick"
  >
    <VbenIcon v-if="action.icon" :icon="action.icon" class="size-4" />
    {{ action.text }}
  </DropdownMenuItem>
</template>
