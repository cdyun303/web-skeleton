import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SystemType } from '#/api';

import { useDictStore } from '@vben/stores';

import { useTool } from '@cdyun/hooks';

import { z } from '#/adapter/form';
import { getSystemDeptListApi } from '#/api/system';
import { $t } from '#/locales';

const { traverseDataWithDisabled } = useTool();
const dictStore = useDictStore();

/**
 * 获取编辑表单的字段配置。如果没有使用多语言，可以直接export一个数组常量
 */
export function useSchema(id?: string): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.dept.name'),
      rules: z
        .string()
        .min(2, $t('ui.formRules.minLength', [$t('system.dept.name'), 2]))
        .max(20, $t('ui.formRules.maxLength', [$t('system.dept.name'), 20])),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getSystemDeptListApi,
        class: 'w-full',
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        afterFetch: (data) => {
          return traverseDataWithDisabled(data, [id]);
        },
      },
      fieldName: 'parent_id',
      label: $t('system.dept.pid'),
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
 * @description 使用函数的形式返回列数据而不是直接export一个Array常量，是为了响应语言切换时重新翻译表头
 * @param onActionClick 表格操作按钮点击事件
 */
export function useColumns(): VxeTableGridColumns<SystemType.SystemDept> {
  return [
    {
      align: 'left',
      field: 'name',
      fixed: 'left',
      title: $t('system.dept.name'),
      treeNode: true,
      width: 180,
    },
    {
      field: 'remark',
      title: $t('page.common.remark'),
    },
    {
      cellRender: { name: 'CellDict', props: { code: 'common_status' } },
      field: 'status',
      title: $t('page.common.status'),
      width: 100,
    },
    {
      field: 'create_at',
      title: $t('page.common.createTime'),
      width: 180,
    },
    {
      field: 'operation',
      title: $t('page.common.operation'),
      align: 'center',
      fixed: 'right',
      width: 220,
      slots: { default: 'opAction' },
    },
  ];
}
