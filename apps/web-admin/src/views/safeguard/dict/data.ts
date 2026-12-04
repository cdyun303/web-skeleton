import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SafeguardType } from '#/api';

import { useDictStore } from '@vben/stores';

import { $t } from '#/locales';
const dictStore = useDictStore();

/**
 * 平台配置表单Schema
 */
export function useDictSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('safeguard.dict.name'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: $t('safeguard.dict.code'),
      rules: 'required',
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
 * 获取表格列配置
 * @param onActionClick 表格操作按钮点击事件
 */
export function useDictColumns(): VxeTableGridColumns<SafeguardType.DictRow> {
  return [
    { align: 'center', type: 'radio', width: 60 },
    { align: 'left', field: 'name', title: $t('safeguard.dict.name') },
    { align: 'left', field: 'code', title: $t('safeguard.dict.code') },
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
  ];
}
