<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import type { VbenFormSchema } from '#/adapter/form';

import { computed, h, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { $te } from '@vben/locales';
import { useDictStore } from '@vben/stores';
import { getPopupContainer } from '@vben/utils';

import { useCode, useTool } from '@cdyun/hooks';
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';
import { message } from 'antdv-next';

import { useVbenForm, z } from '#/adapter/form';
import {
  addSystemMenuApi,
  getSystemMenuListApi,
  SystemType,
  updateSystemMenuApi,
} from '#/api';
import { $t } from '#/locales';
import { componentKeys } from '#/router/routes';

import { getMenuTypeOptions } from '../data';
const emit = defineEmits<{
  success: [];
}>();

const dictStore = useDictStore();
const { transformDataType } = useTool();

const { getSelectCode } = useCode();
const formData = ref<SystemType.SystemMenu>();
const titleSuffix = ref<string>();

type MenuDrawerData =
  | SystemType.SystemMenu
  | { pid?: SystemType.SystemMenu['pid'] };
type MenuSubmitValues = Omit<SystemType.SystemMenu, 'children' | 'id'>;
type MenuFormValues = MenuSubmitValues & { linkSrc?: string };

function encodeMenuFormValues(
  values: Readonly<MenuFormValues>,
): MenuSubmitValues {
  const { linkSrc, ...formValues } = values;
  if (values.type === 'link') {
    const meta = { ...values.meta, link: linkSrc };
    Reflect.deleteProperty(meta, 'iframeSrc');
    return {
      ...formValues,
      meta,
    };
  }
  if (values.type === 'embedded') {
    const meta = { ...values.meta, iframeSrc: linkSrc };
    Reflect.deleteProperty(meta, 'link');
    return {
      ...formValues,
      meta,
    };
  }
  return formValues;
}

function decodeMenuFormValues(
  values: Readonly<MenuSubmitValues>,
): MenuFormValues {
  let linkSrc: string | undefined;
  if (values.type === 'link') {
    linkSrc = values.meta?.link;
  } else if (values.type === 'embedded') {
    linkSrc = values.meta?.iframeSrc;
  }
  return { ...values, linkSrc };
}

const schema: VbenFormSchema<MenuFormValues>[] = [
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getMenuTypeOptions(),
      optionType: 'button',
    },
    defaultValue: 'menu',
    fieldName: 'type',
    formItemClass: 'col-span-2 md:col-span-2',
    label: $t('page.common.type'),
  },
  {
    component: 'Input',
    componentProps() {
      // 不需要处理多语言时就无需这么做
      return {
        ...(titleSuffix.value && { suffix: titleSuffix.value }),
        onChange({ target: { value } }: { target: { value: string } }) {
          titleSuffix.value = value && $te(value) ? $t(value) : undefined;
        },
      };
    },
    fieldName: 'meta.title',
    label: $t('system.menu.title'),
    rules: 'required',
  },
  {
    component: 'ApiTreeSelect',
    componentProps: {
      api: getSystemMenuListApi,
      afterFetch: (data) => {
        return transformDataType(data, 'id', 'number', 'children');
      },
      class: 'w-full',
      filterTreeNode(input: string, node: Recordable<any>) {
        if (!input || input.length === 0) {
          return true;
        }
        const title: string = node.meta?.title ?? '';
        if (!title) return false;
        return title.includes(input) || $t(title).includes(input);
      },
      getPopupContainer,
      labelField: 'meta.title',
      showSearch: true,
      treeDefaultExpandAll: true,
      valueField: 'id',
      childrenField: 'children',
      allowClear: true,
    },
    fieldName: 'pid',
    label: $t('system.menu.parent'),
    renderComponentContent() {
      return {
        treeTitleRender({
          label,
          meta,
        }: {
          label: string;
          meta: Recordable<any>;
        }) {
          const coms = [];
          if (!label) return '';
          if (meta?.icon) {
            coms.push(h(IconifyIcon, { class: 'size-4', icon: meta.icon }));
          }
          coms.push(h('span', { class: '' }, $t(label || '')));
          return h('div', { class: 'flex items-center gap-1' }, coms);
        },
      };
    },
  },
  {
    component: 'Input',
    fieldName: 'name',
    label: $t('system.menu.name'),
    rules: z
      .string()
      .min(2, $t('ui.formRules.minLength', [$t('system.menu.name'), 2]))
      .max(30, $t('ui.formRules.maxLength', [$t('system.menu.name'), 30])),
  },
  {
    component: 'Input',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['catalog', 'embedded', 'menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'path',
    label: $t('system.menu.path'),
    rules: z
      .string()
      .min(2, $t('ui.formRules.minLength', [$t('system.menu.path'), 2]))
      .max(100, $t('ui.formRules.maxLength', [$t('system.menu.path'), 100])),
  },
  {
    component: 'Input',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['embedded', 'menu'].includes(values.type) && values.hideInMenu,
        };
      },
      triggerFields: ['type', 'hideInMenu'],
    },
    fieldName: 'activePath',
    help: $t('system.menu.activePathHelp'),
    label: $t('system.menu.activePath'),
    rules: z
      .string()
      .min(2, $t('ui.formRules.minLength', [$t('system.menu.path'), 2]))
      .max(100, $t('ui.formRules.maxLength', [$t('system.menu.path'), 100]))
      .optional(),
  },
  {
    component: 'IconPicker',
    componentProps: {
      prefix: 'lucide',
    },
    dependencies: {
      resolve({ values }) {
        return {
          show: ['catalog', 'embedded', 'link', 'menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.icon',
    label: $t('system.menu.icon'),
  },
  {
    component: 'IconPicker',
    componentProps: {
      prefix: 'lucide',
    },
    dependencies: {
      resolve({ values }) {
        return {
          show: ['catalog', 'embedded', 'menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.activeIcon',
    label: $t('system.menu.activeIcon'),
  },
  {
    component: 'AutoComplete',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      filterOption(input: string, option: { value: string }) {
        return option.value.toLowerCase().includes(input.toLowerCase());
      },
      options: componentKeys.map((v) => ({ value: v })),
    },
    dependencies: {
      resolve({ values }) {
        return {
          show: values.type === 'menu',
          rules: values.type === 'menu' ? 'required' : null,
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'component',
    label: $t('system.menu.component'),
  },
  {
    component: 'Input',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['embedded', 'link'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'linkSrc',
    label: $t('system.menu.linkSrc'),
    rules: z.url($t('ui.formRules.invalidURL')),
  },
  {
    component: 'TreeSelect',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['button', 'catalog', 'embedded', 'menu'].includes(values.type),
          rules: values.type === 'button' ? 'required' : null,
        };
      },
      triggerFields: ['type'],
    },
    componentProps: {
      class: 'w-full',
      allowClear: true,
      placeholder: '请选择',
      showSearch: true,
      treeNodeFilterProp: 'label',
      treeDefaultExpandAll: true,
      fieldNames: {
        label: 'name',
        value: 'code',
        children: 'children',
      },
      treeData: getSelectCode(),
    },
    fieldName: 'authCode',
    label: $t('system.menu.authCode'),
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: dictStore.getDictSync('common_status'),
      optionType: 'button',
    },
    defaultValue: 1,
    fieldName: 'status',
    label: $t('page.common.status'),
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      options: [
        { label: $t('system.menu.badgeType.dot'), value: 'dot' },
        { label: $t('system.menu.badgeType.normal'), value: 'normal' },
      ],
    },
    dependencies: {
      resolve({ values }) {
        return {
          show: values.type !== 'button',
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.badgeType',
    label: $t('system.menu.badgeType.title'),
  },
  {
    component: 'Input',
    dependencies: {
      resolve: ({ values }) => {
        return {
          componentProps: {
            allowClear: true,
            class: 'w-full',
            disabled: values.meta?.badgeType !== 'normal',
          },
          show: values.type !== 'button',
        };
      },
      triggerFields: ['meta.badgeType', 'type'],
    },
    fieldName: 'meta.badge',
    label: $t('system.menu.badge'),
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      options: SystemType.BadgeVariants.map((v) => ({
        label: v,
        value: v,
      })),
    },
    dependencies: {
      resolve({ values }) {
        return {
          show: values.type !== 'button',
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.badgeVariants',
    label: $t('system.menu.badgeVariants'),
  },
  {
    component: 'InputNumber',
    fieldName: 'meta.order',
    label: $t('page.common.order'),
    componentProps: {
      class: 'w-full',
    },
  },
  {
    component: 'Divider',
    dependencies: {
      resolve({ values }) {
        return {
          show: !['button', 'link'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'divider1',
    formItemClass: 'col-span-2 md:col-span-2 pb-0',
    hideLabel: true,
    renderComponentContent() {
      return {
        default: () => $t('system.menu.advancedSettings'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.keepAlive',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.keepAlive'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['embedded', 'menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.affixTab',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.affixTab'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: !['button'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.hideInMenu',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.hideInMenu'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: ['catalog', 'menu'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.hideChildrenInMenu',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.hideChildrenInMenu'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: !['button', 'link'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.hideInBreadcrumb',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.hideInBreadcrumb'),
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      resolve({ values }) {
        return {
          show: !['button', 'link'].includes(values.type),
        };
      },
      triggerFields: ['type'],
    },
    fieldName: 'meta.hideInTab',
    renderComponentContent() {
      return {
        default: () => $t('system.menu.hideInTab'),
      };
    },
  },
];

const breakpoints = useBreakpoints(breakpointsTailwind);
const isHorizontal = computed(() => breakpoints.greaterOrEqual('md').value);

const [Form, formApi] = useVbenForm({
  codec: {
    decode: decodeMenuFormValues,
    encode: encodeMenuFormValues,
  },
  commonConfig: {
    colon: true,
    formItemClass: 'col-span-2 md:col-span-1',
  },
  schema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});
const [Drawer, drawerApi] = useVbenDrawer<MenuDrawerData>({
  onConfirm: onSubmit,
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData();
      if (data && 'id' in data) {
        formData.value = data;
        await formApi.setSubmitValues(data);
        titleSuffix.value = formData.value.meta?.title
          ? $t(formData.value.meta.title)
          : '';
      } else {
        formData.value = undefined;
        formApi.reset();
        await formApi.setValues(data ?? {});
        titleSuffix.value = '';
      }
    }
  },
});

defineExpose({ drawerApi });

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    drawerApi.lock();
    const data = await formApi.getRawValues();
    if (!data.authCode) {
      data.authCode = '';
    }
    try {
      await (formData.value?.id
        ? updateSystemMenuApi(formData.value.id, data)
        : addSystemMenuApi(data));
      message.success($t('ui.actionMessage.operationSuccess'));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  }
}
const getDrawerTitle = computed(() =>
  formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.menu.name')])
    : $t('ui.actionTitle.create', [$t('system.menu.name')]),
);
</script>
<template>
  <Drawer class="w-full max-w-200" :title="getDrawerTitle">
    <Form class="mx-4" :layout="isHorizontal ? 'horizontal' : 'vertical'" />
  </Drawer>
</template>
