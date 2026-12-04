import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { useDictStore } from '@vben/stores';

import { $t } from '#/locales';
const dictStore = useDictStore();

/**
 * 平台配置表单Schema
 */
export function useConfigOptionSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'label',
      label: $t('safeguard.configOption.labelName'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'field',
      label: $t('safeguard.configOption.fieldName'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        options: dictStore.getDictSync('form_component'),
      },
      fieldName: 'type',
      label: $t('safeguard.configOption.componentType'),
      rules: 'required',
    },
    {
      component: 'Input',
      dependencies: {
        triggerFields: ['type'],
        resolve({ values }) {
          return {
            show: ['radio', 'select'].includes(values.type),
          };
        },
      },
      fieldName: 'opButton',
      label: $t('safeguard.configOption.componentOptions'),
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: $t('page.common.remark'),
    },
    {
      component: 'InputNumber',
      componentProps: {
        min: 0,
        max: 100,
      },
      defaultValue: 99,
      fieldName: 'order',
      label: $t('page.common.order'),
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
  ];
}

/**
 * 获取表格列配置
 * @param onActionClick 表格操作按钮点击事件
 */
export function useConfigOptionColumns(): VxeTableGridColumns<SafeguardType.ConfigOptionRow> {
  return [
    { align: 'center', type: 'checkbox', width: 60 },
    {
      align: 'left',
      field: 'label',
      title: $t('safeguard.configOption.labelName'),
    },
    {
      align: 'left',
      field: 'field',
      title: $t('safeguard.configOption.fieldName'),
    },
    { align: 'left', field: 'remark', title: $t('page.common.remark') },
    {
      cellRender: {
        name: 'CellDict',
        props: { code: 'form_component', variant: 'filled' },
      },
      field: 'type',
      title: $t('safeguard.configOption.componentType'),
      width: 120,
    },
    { field: 'order', title: $t('page.common.order'), width: 100 },
    {
      cellRender: {
        name: 'CellDict',
        props: { code: 'is_system', type: 'Text' },
      },
      field: 'is_system',
      title: $t('page.common.systemType'),
      width: 100,
    },
    {
      cellRender: { name: 'CellDict', props: { code: 'common_status' } },
      field: 'status',
      title: $t('page.common.status'),
      width: 100,
    },
    {
      field: 'operation',
      title: $t('page.common.operation'),
      align: 'center',
      fixed: 'right',
      width: 120,
      slots: { default: 'opAction' },
    },
  ];
}
