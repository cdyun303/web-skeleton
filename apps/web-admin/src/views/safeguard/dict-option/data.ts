import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { useDictStore } from '@vben/stores';

import { $t } from '#/locales';
const dictStore = useDictStore();

/**
 * 字典Option配置表单Schema
 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'label',
      label: $t('safeguard.dictOption.labelName'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'value',
      label: $t('safeguard.dictOption.valueName'),
      rules: 'required',
    },
    {
      component: 'ColorPicker',
      fieldName: 'color',
      label: $t('safeguard.dictOption.color'),
      rules: 'required',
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
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: $t('page.common.remark'),
    },
  ];
}

/**
 * 获取表格表单
 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'label',
      label: $t('safeguard.dictOption.labelName'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: dictStore.getDictSync('common_status'),
      },
      fieldName: 'status',
      label: $t('page.common.status'),
    },
  ];
}

/**
 * 获取表格列配置
 * @param onActionClick 表格操作按钮点击事件
 */
export function useGaridColumns(): VxeTableGridColumns<SafeguardType.DictOptionRow> {
  return [
    { align: 'center', type: 'checkbox', width: 60 },
    {
      field: 'label',
      align: 'left',
      title: $t('safeguard.dictOption.labelName'),
      slots: { default: 'label' },
    },
    {
      field: 'value',
      align: 'left',
      title: $t('safeguard.dictOption.valueName'),
    },
    {
      field: 'color',
      title: $t('safeguard.dictOption.color'),
    },
    {
      field: 'order',
      title: $t('page.common.order'),
      width: 100,
    },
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
